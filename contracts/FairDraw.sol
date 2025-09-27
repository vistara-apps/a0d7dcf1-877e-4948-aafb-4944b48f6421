// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title FairDraw Protocol
 * @dev A trustless draw protocol with on-chain insurance using Chainlink VRF
 */
contract FairDraw is Ownable, ReentrancyGuard {
    // Structs
    struct Draw {
        uint256 drawId;
        address creator;
        uint256 startTime;
        uint256 endTime;
        uint256 entryFee;
        uint256 maxParticipants;
        uint256 prizePool;
        DrawStatus status;
        bytes32 randomnessRequestId;
    }

    struct Participant {
        address walletAddress;
        uint256 entryTimestamp;
        bool isInsured;
        uint256 insurancePolicyId;
    }

    struct Outcome {
        uint256 outcomeId;
        uint256 drawId;
        address winnerAddress;
        uint256 timestamp;
        uint256 randomnessValue;
    }

    struct InsurancePolicy {
        uint256 policyId;
        address participant;
        uint256 drawId;
        uint256 coverageAmount;
        uint256 premiumAmount;
        InsuranceStatus coverageStatus;
    }

    // Enums
    enum DrawStatus { Created, Active, Completed, Cancelled }
    enum InsuranceStatus { Active, Claimed, Expired }

    // State variables
    mapping(uint256 => Draw) public draws;
    mapping(uint256 => Participant[]) public drawParticipants;
    mapping(uint256 => Outcome) public drawOutcomes;
    mapping(uint256 => InsurancePolicy) public insurancePolicies;

    mapping(address => uint256[]) public userDraws;
    mapping(address => uint256[]) public userParticipations;

    uint256 public nextDrawId = 1;
    uint256 public nextInsuranceId = 1;

    // Events
    event DrawCreated(uint256 indexed drawId, address indexed creator, uint256 prizePool);
    event DrawJoined(uint256 indexed drawId, address indexed participant, bool insured);
    event DrawCompleted(uint256 indexed drawId, address indexed winner, uint256 prizeAmount);
    event InsurancePurchased(uint256 indexed policyId, address indexed participant, uint256 coverageAmount);
    event InsuranceClaimed(uint256 indexed policyId, address indexed participant, uint256 claimAmount);

    // Modifiers
    modifier onlyActiveDraw(uint256 _drawId) {
        require(draws[_drawId].status == DrawStatus.Active, "Draw is not active");
        require(block.timestamp <= draws[_drawId].endTime, "Draw has ended");
        _;
    }

    modifier onlyDrawCreator(uint256 _drawId) {
        require(draws[_drawId].creator == msg.sender, "Only draw creator can perform this action");
        _;
    }

    /**
     * @dev Create a new draw
     * @param _entryFee Cost to enter the draw
     * @param _maxParticipants Maximum number of participants
     * @param _duration Duration of the draw in seconds
     */
    function createDraw(
        uint256 _entryFee,
        uint256 _maxParticipants,
        uint256 _duration
    ) external payable returns (uint256) {
        require(_entryFee > 0, "Entry fee must be greater than 0");
        require(_maxParticipants > 1, "Must allow at least 2 participants");
        require(_duration > 0, "Duration must be greater than 0");
        require(msg.value >= _entryFee, "Insufficient funds for initial entry");

        uint256 drawId = nextDrawId++;

        draws[drawId] = Draw({
            drawId: drawId,
            creator: msg.sender,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            entryFee: _entryFee,
            maxParticipants: _maxParticipants,
            prizePool: msg.value,
            status: DrawStatus.Active,
            randomnessRequestId: bytes32(0)
        });

        // Creator automatically joins the draw
        _joinDraw(drawId, msg.sender, false);

        userDraws[msg.sender].push(drawId);

        emit DrawCreated(drawId, msg.sender, msg.value);

        return drawId;
    }

    /**
     * @dev Join an existing draw
     * @param _drawId ID of the draw to join
     * @param _withInsurance Whether to purchase insurance
     */
    function joinDraw(uint256 _drawId, bool _withInsurance) external payable onlyActiveDraw(_drawId) nonReentrant {
        Draw storage draw = draws[_drawId];
        require(drawParticipants[_drawId].length < draw.maxParticipants, "Draw is full");

        uint256 totalCost = draw.entryFee;
        if (_withInsurance) {
            totalCost += calculateInsurancePremium(draw.entryFee);
        }

        require(msg.value >= totalCost, "Insufficient payment");

        _joinDraw(_drawId, msg.sender, _withInsurance);

        // Update prize pool
        draw.prizePool += draw.entryFee;

        userParticipations[msg.sender].push(_drawId);

        emit DrawJoined(_drawId, msg.sender, _withInsurance);
    }

    /**
     * @dev Internal function to handle draw joining
     */
    function _joinDraw(uint256 _drawId, address _participant, bool _withInsurance) internal {
        Participant memory participant = Participant({
            walletAddress: _participant,
            entryTimestamp: block.timestamp,
            isInsured: _withInsurance,
            insurancePolicyId: 0
        });

        if (_withInsurance) {
            uint256 policyId = _createInsurancePolicy(_drawId, _participant, draws[_drawId].entryFee);
            participant.insurancePolicyId = policyId;
        }

        drawParticipants[_drawId].push(participant);
    }

    /**
     * @dev Create an insurance policy for a participant
     */
    function _createInsurancePolicy(uint256 _drawId, address _participant, uint256 _entryFee) internal returns (uint256) {
        uint256 policyId = nextInsuranceId++;
        uint256 premium = calculateInsurancePremium(_entryFee);
        uint256 coverage = _entryFee; // Full coverage for entry fee

        insurancePolicies[policyId] = InsurancePolicy({
            policyId: policyId,
            participant: _participant,
            drawId: _drawId,
            coverageAmount: coverage,
            premiumAmount: premium,
            coverageStatus: InsuranceStatus.Active
        });

        emit InsurancePurchased(policyId, _participant, coverage);

        return policyId;
    }

    /**
     * @dev Calculate insurance premium (5% of entry fee)
     */
    function calculateInsurancePremium(uint256 _entryFee) public pure returns (uint256) {
        return (_entryFee * 5) / 100;
    }

    /**
     * @dev Complete a draw (called after VRF fulfillment)
     * @param _drawId ID of the draw
     * @param _randomness Random value from VRF
     */
    function completeDraw(uint256 _drawId, uint256 _randomness) external onlyOwner {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Active, "Draw is not active");
        require(block.timestamp > draw.endTime, "Draw has not ended yet");

        Participant[] memory participants = drawParticipants[_drawId];
        require(participants.length > 0, "No participants in draw");

        // Select winner using randomness
        uint256 winnerIndex = _randomness % participants.length;
        address winner = participants[winnerIndex].walletAddress;

        // Create outcome record
        uint256 outcomeId = uint256(keccak256(abi.encodePacked(_drawId, _randomness, block.timestamp)));

        drawOutcomes[_drawId] = Outcome({
            outcomeId: outcomeId,
            drawId: _drawId,
            winnerAddress: winner,
            timestamp: block.timestamp,
            randomnessValue: _randomness
        });

        // Update draw status
        draw.status = DrawStatus.Completed;

        // Transfer prize to winner
        (bool success,) = payable(winner).call{value: draw.prizePool}("");
        require(success, "Prize transfer failed");

        emit DrawCompleted(_drawId, winner, draw.prizePool);
    }

    /**
     * @dev Claim insurance payout
     * @param _policyId ID of the insurance policy
     */
    function claimInsurance(uint256 _policyId) external nonReentrant {
        InsurancePolicy storage policy = insurancePolicies[_policyId];
        require(policy.participant == msg.sender, "Not policy owner");
        require(policy.coverageStatus == InsuranceStatus.Active, "Policy not active");

        Draw memory draw = draws[policy.drawId];
        require(draw.status == DrawStatus.Completed, "Draw not completed");

        // Check if participant lost (not the winner)
        Outcome memory outcome = drawOutcomes[policy.drawId];
        require(outcome.winnerAddress != msg.sender, "Winner cannot claim insurance");

        // Mark policy as claimed
        policy.coverageStatus = InsuranceStatus.Claimed;

        // Transfer insurance payout
        (bool success,) = payable(msg.sender).call{value: policy.coverageAmount}("");
        require(success, "Insurance payout failed");

        emit InsuranceClaimed(_policyId, msg.sender, policy.coverageAmount);
    }

    /**
     * @dev Get draw participants
     */
    function getDrawParticipants(uint256 _drawId) external view returns (Participant[] memory) {
        return drawParticipants[_drawId];
    }

    /**
     * @dev Get user's created draws
     */
    function getUserDraws(address _user) external view returns (uint256[] memory) {
        return userDraws[_user];
    }

    /**
     * @dev Get user's participations
     */
    function getUserParticipations(address _user) external view returns (uint256[] memory) {
        return userParticipations[_user];
    }

    /**
     * @dev Withdraw contract balance (only owner, for maintenance)
     */
    function withdrawFunds() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");

        (bool success,) = payable(owner()).call{value: balance}("");
        require(success, "Withdrawal failed");
    }
}

