// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";
import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";
import "./FairDraw.sol";

/**
 * @title VRF Draw Manager
 * @dev Manages VRF requests for FairDraw protocol
 */
contract VRFDraw is VRFConsumerBaseV2, Ownable {
    VRFCoordinatorV2Interface private immutable i_vrfCoordinator;
    FairDraw public fairDraw;

    // VRF Configuration
    bytes32 private immutable i_gasLane;
    uint64 private immutable i_subscriptionId;
    uint32 private immutable i_callbackGasLimit;
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS = 1;

    // State
    mapping(uint256 => uint256) public requestIdToDrawId;
    mapping(uint256 => address) public requestIdToRequester;

    event VRFRequested(uint256 indexed requestId, uint256 indexed drawId, address requester);
    event VRFulfilled(uint256 indexed requestId, uint256 indexed drawId, uint256 randomness);

    constructor(
        address vrfCoordinatorV2,
        bytes32 gasLane,
        uint64 subscriptionId,
        uint32 callbackGasLimit,
        address fairDrawAddress
    ) VRFConsumerBaseV2(vrfCoordinatorV2) {
        i_vrfCoordinator = VRFCoordinatorV2Interface(vrfCoordinatorV2);
        i_gasLane = gasLane;
        i_subscriptionId = subscriptionId;
        i_callbackGasLimit = callbackGasLimit;
        fairDraw = FairDraw(fairDrawAddress);
    }

    /**
     * @dev Request randomness for a draw
     * @param _drawId ID of the draw to complete
     */
    function requestRandomness(uint256 _drawId) external returns (uint256 requestId) {
        // Verify caller has permission (could be draw creator or automated system)
        require(msg.sender == owner() || msg.sender == address(fairDraw), "Unauthorized");

        requestId = i_vrfCoordinator.requestRandomWords(
            i_gasLane,
            i_subscriptionId,
            REQUEST_CONFIRMATIONS,
            i_callbackGasLimit,
            NUM_WORDS
        );

        requestIdToDrawId[requestId] = _drawId;
        requestIdToRequester[requestId] = msg.sender;

        emit VRFRequested(requestId, _drawId, msg.sender);

        return requestId;
    }

    /**
     * @dev VRF Coordinator callback
     */
    function fulfillRandomWords(uint256 requestId, uint256[] memory randomWords) internal override {
        uint256 drawId = requestIdToDrawId[requestId];
        uint256 randomness = randomWords[0];

        emit VRFulfilled(requestId, drawId, randomness);

        // Complete the draw with the randomness
        fairDraw.completeDraw(drawId, randomness);
    }

    /**
     * @dev Update FairDraw contract address
     */
    function updateFairDrawAddress(address newAddress) external onlyOwner {
        fairDraw = FairDraw(newAddress);
    }
}

