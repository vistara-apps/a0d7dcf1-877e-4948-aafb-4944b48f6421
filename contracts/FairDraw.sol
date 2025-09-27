// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "./VRFConsumer.sol";

contract FairDraw is Ownable, ReentrancyGuard, VRFConsumerBaseV2Plus {
    using Counters for Counters.Counter;

    Counters.Counter private _drawIds;

    enum DrawStatus { Created, Active, Drawing, Completed, Cancelled, Failed }
    enum InsuranceStatus { Active, Claimed, Expired, Cancelled }

    struct Draw {
        uint256 drawId;
        address creator;
        uint256 startTime;
        uint256 endTime;
        uint256 entryFee;
        uint256 maxParticipants;
        uint256 prizePool;
        DrawStatus status;
        bytes32 randomnessProof;
        uint256 currentParticipants;
        string title;
        string description;
    }

    struct Participant {
        uint256 participantId;
        uint256 drawId;
        address walletAddress;
        uint256 entryTimestamp;
        bool isInsured;
        uint256 insurancePolicyId;
        bytes32 entryTxHash;
    }

    struct Outcome {
        uint256 outcomeId;
        uint256 drawId;
        address winnerAddress;
        uint256 timestamp;
        uint256 randomnessValue;
        uint256 prizeAmount;
        bytes32 payoutTxHash;
    }

    struct InsurancePolicy {
        uint256 policyId;
        uint256 participantId;
        uint256 drawId;
        CoverageType coverageType;
        uint256 coverageAmount;
        uint256 premiumAmount;
        InsuranceStatus status;
        uint256 payoutAmount;
        bytes32 claimTxHash;
    }

    enum CoverageType {
        OrganizerDefault,
        SmartContractExploit,
        NetworkFailure,
        Comprehensive
    }

    // State variables
    mapping(uint256 => Draw) public draws;
    mapping(uint256 => Participant[]) public drawParticipants;
    mapping(uint256 => Outcome) public drawOutcomes;
    mapping(uint256 => InsurancePolicy) public insurancePolicies;
    mapping(address => uint256[]) public userDraws;
    mapping(address => uint256[]) public userParticipations;

    Counters.Counter private _participantIds;
    Counters.Counter private _insuranceIds;
    Counters.Counter private _outcomeIds;

    // Events
    event DrawCreated(uint256 indexed drawId, address indexed creator, uint256 entryFee, uint256 maxParticipants);
    event DrawJoined(uint256 indexed drawId, address indexed participant, uint256 participantId, bool insured);
    event DrawCompleted(uint256 indexed drawId, address indexed winner, uint256 prizeAmount);
    event InsurancePurchased(uint256 indexed policyId, uint256 indexed drawId, address indexed participant, CoverageType coverageType);
    event InsuranceClaimed(uint256 indexed policyId, address indexed claimant, uint256 payoutAmount);
    event PrizeClaimed(uint256 indexed drawId, address indexed winner, uint256 amount);

    // Modifiers
    modifier onlyActiveDraw(uint256 drawId) {
        require(draws[drawId].status == DrawStatus.Active, "Draw is not active");
        require(block.timestamp < draws[drawId].endTime, "Draw has ended");
        _;
    }

    modifier onlyDrawCreator(uint256 drawId) {
        require(draws[drawId].creator == msg.sender, "Only draw creator can perform this action");
        _;
    }

    modifier drawExists(uint256 drawId) {
        require(draws[drawId].drawId != 0, "Draw does not exist");
        _;
    }

    constructor(
        address _vrfCoordinator,
        bytes32 _keyHash,
        uint256 _subscriptionId
    ) VRFConsumerBaseV2Plus(_vrfCoordinator) Ownable(msg.sender) {
        s_keyHash = _keyHash;
        s_subscriptionId = _subscriptionId;
    }

    // Create a new draw
    function createDraw(
        uint256 _entryFee,
        uint256 _maxParticipants,
        uint256 _duration,
        string memory _title,
        string memory _description
    ) external payable returns (uint256) {
        require(_entryFee > 0, "Entry fee must be greater than 0");
        require(_maxParticipants > 1, "Max participants must be greater than 1");
        require(_duration >= 1 days, "Duration must be at least 1 day");
        require(_duration <= 30 days, "Duration cannot exceed 30 days");
        require(bytes(_title).length > 0, "Title cannot be empty");

        _drawIds.increment();
        uint256 drawId = _drawIds.current();

        draws[drawId] = Draw({
            drawId: drawId,
            creator: msg.sender,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            entryFee: _entryFee,
            maxParticipants: _maxParticipants,
            prizePool: 0,
            status: DrawStatus.Active,
            randomnessProof: bytes32(0),
            currentParticipants: 0,
            title: _title,
            description: _description
        });

        userDraws[msg.sender].push(drawId);

        emit DrawCreated(drawId, msg.sender, _entryFee, _maxParticipants);
        return drawId;
    }

    // Join a draw
    function joinDraw(uint256 _drawId, bool _withInsurance, CoverageType _coverageType)
        external
        payable
        drawExists(_drawId)
        onlyActiveDraw(_drawId)
        nonReentrant
    {
        Draw storage draw = draws[_drawId];
        require(draw.currentParticipants < draw.maxParticipants, "Draw is full");
        require(msg.value >= draw.entryFee, "Insufficient payment");

        // Check if user already joined
        for (uint256 i = 0; i < drawParticipants[_drawId].length; i++) {
            require(drawParticipants[_drawId][i].walletAddress != msg.sender, "Already joined this draw");
        }

        _participantIds.increment();
        uint256 participantId = _participantIds.current();

        uint256 insurancePolicyId = 0;
        uint256 totalCost = draw.entryFee;

        if (_withInsurance) {
            insurancePolicyId = _createInsurancePolicy(participantId, _drawId, _coverageType);
            totalCost += insurancePolicies[insurancePolicyId].premiumAmount;
        }

        require(msg.value >= totalCost, "Insufficient payment for entry fee and insurance");

        // Add participant
        drawParticipants[_drawId].push(Participant({
            participantId: participantId,
            drawId: _drawId,
            walletAddress: msg.sender,
            entryTimestamp: block.timestamp,
            isInsured: _withInsurance,
            insurancePolicyId: insurancePolicyId,
            entryTxHash: keccak256(abi.encodePacked(msg.sender, _drawId, block.timestamp))
        }));

        draw.currentParticipants++;
        draw.prizePool += draw.entryFee;
        userParticipations[msg.sender].push(_drawId);

        // Refund excess payment
        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }

        emit DrawJoined(_drawId, msg.sender, participantId, _withInsurance);
    }

    // Complete draw and request randomness
    function completeDraw(uint256 _drawId)
        external
        drawExists(_drawId)
        onlyDrawCreator(_drawId)
        nonReentrant
    {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Active, "Draw is not active");
        require(block.timestamp >= draw.endTime, "Draw has not ended yet");
        require(draw.currentParticipants > 0, "No participants in draw");

        draw.status = DrawStatus.Drawing;

        // Request randomness from Chainlink VRF
        requestRandomWords();
        pendingDrawId = _drawId;
    }

    // Internal function to handle VRF fulfillment
    function fulfillRandomWords(uint256 requestId, uint256[] calldata randomWords) internal override {
        uint256 drawId = pendingDrawId;
        Draw storage draw = draws[drawId];

        require(draw.status == DrawStatus.Drawing, "Draw is not in drawing state");

        uint256 randomnessValue = randomWords[0];
        uint256 winnerIndex = randomnessValue % draw.currentParticipants;
        address winnerAddress = drawParticipants[drawId][winnerIndex].walletAddress;

        // Create outcome
        _outcomeIds.increment();
        uint256 outcomeId = _outcomeIds.current();

        drawOutcomes[drawId] = Outcome({
            outcomeId: outcomeId,
            drawId: drawId,
            winnerAddress: winnerAddress,
            timestamp: block.timestamp,
            randomnessValue: randomnessValue,
            prizeAmount: draw.prizePool,
            payoutTxHash: bytes32(0)
        });

        draw.status = DrawStatus.Completed;
        draw.randomnessProof = keccak256(abi.encodePacked(randomnessValue, winnerAddress, drawId));

        // Transfer prize to winner
        payable(winnerAddress).transfer(draw.prizePool);

        emit DrawCompleted(drawId, winnerAddress, draw.prizePool);
    }

    // Claim insurance payout
    function claimInsurance(uint256 _policyId) external nonReentrant {
        InsurancePolicy storage policy = insurancePolicies[_policyId];
        require(policy.policyId != 0, "Insurance policy does not exist");
        require(policy.status == InsuranceStatus.Active, "Policy is not active");

        // Find the participant and draw
        Participant memory participant = _getParticipantById(policy.participantId);
        Draw memory draw = draws[participant.drawId];

        require(draw.status == DrawStatus.Failed || draw.status == DrawStatus.Cancelled,
                "Draw must be failed or cancelled to claim insurance");

        policy.status = InsuranceStatus.Claimed;
        policy.payoutAmount = policy.coverageAmount;
        policy.claimTxHash = keccak256(abi.encodePacked(msg.sender, _policyId, block.timestamp));

        // Transfer insurance payout
        payable(msg.sender).transfer(policy.coverageAmount);

        emit InsuranceClaimed(_policyId, msg.sender, policy.coverageAmount);
    }

    // Internal function to create insurance policy
    function _createInsurancePolicy(
        uint256 _participantId,
        uint256 _drawId,
        CoverageType _coverageType
    ) internal returns (uint256) {
        _insuranceIds.increment();
        uint256 policyId = _insuranceIds.current();

        Draw memory draw = draws[_drawId];
        uint256 coverageAmount = draw.entryFee; // 100% coverage by default
        uint256 premiumMultiplier;

        if (_coverageType == CoverageType.OrganizerDefault) {
            premiumMultiplier = 5; // 5%
        } else if (_coverageType == CoverageType.SmartContractExploit) {
            premiumMultiplier = 3; // 3%
        } else if (_coverageType == CoverageType.NetworkFailure) {
            premiumMultiplier = 2; // 2%
            coverageAmount = (draw.entryFee * 80) / 100; // 80% coverage
        } else if (_coverageType == CoverageType.Comprehensive) {
            premiumMultiplier = 8; // 8%
        }

        uint256 premiumAmount = (draw.entryFee * premiumMultiplier) / 100;

        insurancePolicies[policyId] = InsurancePolicy({
            policyId: policyId,
            participantId: _participantId,
            drawId: _drawId,
            coverageType: _coverageType,
            coverageAmount: coverageAmount,
            premiumAmount: premiumAmount,
            status: InsuranceStatus.Active,
            payoutAmount: 0,
            claimTxHash: bytes32(0)
        });

        emit InsurancePurchased(policyId, _drawId, msg.sender, _coverageType);
        return policyId;
    }

    // Helper function to get participant by ID
    function _getParticipantById(uint256 _participantId) internal view returns (Participant memory) {
        // This is a simplified implementation - in production, you'd want a more efficient lookup
        for (uint256 drawId = 1; drawId <= _drawIds.current(); drawId++) {
            Participant[] memory participants = drawParticipants[drawId];
            for (uint256 i = 0; i < participants.length; i++) {
                if (participants[i].participantId == _participantId) {
                    return participants[i];
                }
            }
        }
        revert("Participant not found");
    }

    // View functions
    function getDraw(uint256 _drawId) external view returns (Draw memory) {
        return draws[_drawId];
    }

    function getDrawParticipants(uint256 _drawId) external view returns (Participant[] memory) {
        return drawParticipants[_drawId];
    }

    function getDrawOutcome(uint256 _drawId) external view returns (Outcome memory) {
        return drawOutcomes[_drawId];
    }

    function getUserDraws(address _user) external view returns (uint256[] memory) {
        return userDraws[_user];
    }

    function getUserParticipations(address _user) external view returns (uint256[] memory) {
        return userParticipations[_user];
    }

    function getInsurancePolicy(uint256 _policyId) external view returns (InsurancePolicy memory) {
        return insurancePolicies[_policyId];
    }

    // Emergency functions
    function cancelDraw(uint256 _drawId) external onlyDrawCreator(_drawId) {
        Draw storage draw = draws[_drawId];
        require(draw.status == DrawStatus.Active, "Draw is not active");

        draw.status = DrawStatus.Cancelled;

        // Refund participants
        for (uint256 i = 0; i < drawParticipants[_drawId].length; i++) {
            address participant = drawParticipants[_drawId][i].walletAddress;
            payable(participant).transfer(draw.entryFee);
        }
    }

    // Withdraw contract balance (only owner, for maintenance)
    function withdrawContractBalance() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}

