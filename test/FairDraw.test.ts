import { expect } from "chai";
import { ethers } from "hardhat";
import { FairDraw } from "../typechain-types";

describe("FairDraw", function () {
  let fairDraw: FairDraw;
  let owner: any;
  let participant1: any;
  let participant2: any;
  let participant3: any;

  beforeEach(async function () {
    [owner, participant1, participant2, participant3] = await ethers.getSigners();

    const FairDraw = await ethers.getContractFactory("FairDraw");
    fairDraw = await FairDraw.deploy();
    await fairDraw.waitForDeployment();
  });

  describe("Draw Creation", function () {
    it("Should create a draw successfully", async function () {
      const entryFee = ethers.parseEther("0.01");
      const maxParticipants = 10;
      const duration = 3600; // 1 hour

      await expect(
        fairDraw.createDraw(entryFee, maxParticipants, duration, {
          value: entryFee
        })
      ).to.emit(fairDraw, "DrawCreated");

      const draw = await fairDraw.draws(1);
      expect(draw.creator).to.equal(owner.address);
      expect(draw.entryFee).to.equal(entryFee);
      expect(draw.maxParticipants).to.equal(maxParticipants);
      expect(draw.status).to.equal(1); // Active
    });

    it("Should reject invalid parameters", async function () {
      const entryFee = 0;
      const maxParticipants = 10;
      const duration = 3600;

      await expect(
        fairDraw.createDraw(entryFee, maxParticipants, duration, {
          value: ethers.parseEther("0.01")
        })
      ).to.be.revertedWith("Entry fee must be greater than 0");
    });
  });

  describe("Draw Participation", function () {
    let drawId: number;

    beforeEach(async function () {
      const entryFee = ethers.parseEther("0.01");
      const maxParticipants = 3;
      const duration = 3600;

      const tx = await fairDraw.createDraw(entryFee, maxParticipants, duration, {
        value: entryFee
      });
      const receipt = await tx.wait();
      drawId = 1; // First draw
    });

    it("Should allow participants to join", async function () {
      const entryFee = ethers.parseEther("0.01");

      await expect(
        fairDraw.connect(participant1).joinDraw(drawId, false, {
          value: entryFee
        })
      ).to.emit(fairDraw, "DrawJoined");

      const participants = await fairDraw.getDrawParticipants(drawId);
      expect(participants.length).to.equal(2); // Creator + participant1
      expect(participants[1].walletAddress).to.equal(participant1.address);
    });

    it("Should handle insurance purchase", async function () {
      const entryFee = ethers.parseEther("0.01");
      const insurancePremium = await fairDraw.calculateInsurancePremium(entryFee);
      const totalCost = entryFee + insurancePremium;

      await expect(
        fairDraw.connect(participant1).joinDraw(drawId, true, {
          value: totalCost
        })
      ).to.emit(fairDraw, "InsurancePurchased");

      const participants = await fairDraw.getDrawParticipants(drawId);
      expect(participants[1].isInsured).to.be.true;
    });
  });

  describe("Draw Completion", function () {
    let drawId: number;

    beforeEach(async function () {
      const entryFee = ethers.parseEther("0.01");
      const maxParticipants = 3;
      const duration = 1; // 1 second for testing

      await fairDraw.createDraw(entryFee, maxParticipants, duration, {
        value: entryFee
      });
      drawId = 1;

      // Add participants
      await fairDraw.connect(participant1).joinDraw(drawId, false, {
        value: entryFee
      });
      await fairDraw.connect(participant2).joinDraw(drawId, false, {
        value: entryFee
      });

      // Wait for draw to end
      await ethers.provider.send("evm_increaseTime", [2]);
      await ethers.provider.send("evm_mine");
    });

    it("Should complete draw and select winner", async function () {
      const initialBalance = await ethers.provider.getBalance(participant1.address);

      await expect(
        fairDraw.completeDraw(drawId, 12345)
      ).to.emit(fairDraw, "DrawCompleted");

      const outcome = await fairDraw.drawOutcomes(drawId);
      expect(outcome.drawId).to.equal(drawId);
      expect(outcome.randomnessValue).to.equal(12345);

      const draw = await fairDraw.draws(drawId);
      expect(draw.status).to.equal(2); // Completed
    });
  });

  describe("Insurance Claims", function () {
    let drawId: number;
    let policyId: number;

    beforeEach(async function () {
      const entryFee = ethers.parseEther("0.01");
      const maxParticipants = 3;
      const duration = 1;

      await fairDraw.createDraw(entryFee, maxParticipants, duration, {
        value: entryFee
      });
      drawId = 1;

      // Participant joins with insurance
      const insurancePremium = await fairDraw.calculateInsurancePremium(entryFee);
      const totalCost = entryFee + insurancePremium;

      const joinTx = await fairDraw.connect(participant1).joinDraw(drawId, true, {
        value: totalCost
      });

      const participants = await fairDraw.getDrawParticipants(drawId);
      policyId = participants[1].insurancePolicyId;

      // Add another participant
      await fairDraw.connect(participant2).joinDraw(drawId, false, {
        value: entryFee
      });

      // Wait for draw to end and complete it
      await ethers.provider.send("evm_increaseTime", [2]);
      await ethers.provider.send("evm_mine");

      // Complete draw (participant2 wins)
      await fairDraw.completeDraw(drawId, 1); // participant2 is index 1
    });

    it("Should allow insurance claims for losers", async function () {
      const initialBalance = await ethers.provider.getBalance(participant1.address);

      await expect(
        fairDraw.connect(participant1).claimInsurance(policyId)
      ).to.emit(fairDraw, "InsuranceClaimed");

      const finalBalance = await ethers.provider.getBalance(participant1.address);
      expect(finalBalance).to.be.gt(initialBalance);
    });

    it("Should prevent winners from claiming insurance", async function () {
      await expect(
        fairDraw.connect(participant2).claimInsurance(policyId)
      ).to.be.revertedWith("Winner cannot claim insurance");
    });
  });
});

