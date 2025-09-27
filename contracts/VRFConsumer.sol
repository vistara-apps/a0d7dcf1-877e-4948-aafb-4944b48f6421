// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2Plus.sol";
import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2PlusInterface.sol";

abstract contract VRFConsumer is VRFConsumerBaseV2Plus {
    VRFCoordinatorV2PlusInterface public COORDINATOR;

    // Your subscription ID.
    uint256 public s_subscriptionId;

    // The gas lane to use, which specifies the maximum gas price to bump to.
    bytes32 public s_keyHash;

    // Depends on the number of requested values that you want sent to the
    // fulfillRandomWords() function. Storing each word costs about 20,000 gas,
    // so 100,000 is a safe default for this example contract. Test and adjust
    // this limit based on the network that you select, the size of the request,
    // and the processing of the callback request in the fulfillRandomWords()
    // function.
    uint32 public callbackGasLimit = 100000;

    // The default is 3, but you can set this higher.
    uint16 public requestConfirmations = 3;

    // For this example, retrieve 1 random value in one request.
    // Cannot exceed VRFCoordinatorV2Plus.MAX_NUM_WORDS.
    uint32 public numWords = 1;

    uint256 public pendingDrawId;

    constructor(address _vrfCoordinator, bytes32 _keyHash, uint256 _subscriptionId)
        VRFConsumerBaseV2Plus(_vrfCoordinator)
    {
        COORDINATOR = VRFCoordinatorV2PlusInterface(_vrfCoordinator);
        s_keyHash = _keyHash;
        s_subscriptionId = _subscriptionId;
    }

    // Assumes the subscription is funded sufficiently.
    function requestRandomWords() internal returns (uint256 requestId) {
        // Will revert if subscription is not set and funded.
        requestId = COORDINATOR.requestRandomWords(
            VRFV2PlusClient.RandomWordsRequest({
                keyHash: s_keyHash,
                subId: s_subscriptionId,
                requestConfirmations: requestConfirmations,
                callbackGasLimit: callbackGasLimit,
                numWords: numWords,
                extraArgs: VRFV2PlusClient.ExtraArgsV1({nativePayment: false})
            })
        );

        return requestId;
    }

    // Override this function in your implementation
    function fulfillRandomWords(uint256 requestId, uint256[] calldata randomWords) internal virtual;
}

