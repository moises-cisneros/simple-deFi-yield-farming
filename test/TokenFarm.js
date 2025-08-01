const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TokenFarm", function () {
    let dappToken, lpToken, tokenFarm;
    let owner, user1, user2, user3;

    beforeEach(async function () {
        // Obtener signers
        [owner, user1, user2, user3] = await ethers.getSigners();

        // Desplegar DappToken
        const DappToken = await ethers.getContractFactory("DAppToken");
        dappToken = await DappToken.deploy(owner.address);
        await dappToken.waitForDeployment();

        // Desplegar LPToken
        const LPToken = await ethers.getContractFactory("LPToken");
        lpToken = await LPToken.deploy(owner.address);
        await lpToken.waitForDeployment();

        // Desplegar TokenFarm
        const TokenFarm = await ethers.getContractFactory("TokenFarm");
        tokenFarm = await TokenFarm.deploy(await dappToken.getAddress(), await lpToken.getAddress());
        await tokenFarm.waitForDeployment();

        // Transferir ownership del DappToken al TokenFarm
        await dappToken.transferOwnership(await tokenFarm.getAddress());

        // Mintear LP tokens para los usuarios de prueba
        const testAmount = ethers.parseEther("1000");
        await lpToken.mint(user1.address, testAmount);
        await lpToken.mint(user2.address, testAmount);
        await lpToken.mint(user3.address, testAmount);
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await tokenFarm.owner()).to.equal(owner.address);
        });

        it("Should set the correct token addresses", async function () {
            expect(await tokenFarm.dappToken()).to.equal(await dappToken.getAddress());
            expect(await tokenFarm.lpToken()).to.equal(await lpToken.getAddress());
        });

        it("Should have correct initial values", async function () {
            expect(await tokenFarm.name()).to.equal("Proportional Token Farm");
            expect(await tokenFarm.rewardPerBlock()).to.equal(ethers.parseEther("1"));
            expect(await tokenFarm.totalStakingBalance()).to.equal(0);
            expect(await tokenFarm.withdrawalFee()).to.equal(100); // 1%
        });
    });

    describe("Deposit", function () {
        it("Should allow users to deposit LP tokens", async function () {
            const depositAmount = ethers.parseEther("100");

            // Aprobar tokens
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), depositAmount);

            // Depositar
            await expect(tokenFarm.connect(user1).deposit(depositAmount))
                .to.emit(tokenFarm, "Deposit")
                .withArgs(user1.address, depositAmount);

            // Verificar balances
            const userInfo = await tokenFarm.getUserInfo(user1.address);
            expect(userInfo.stakingBalance).to.equal(depositAmount);
            expect(userInfo.isStaking).to.be.true;
            expect(userInfo.hasStaked).to.be.true;
            expect(await tokenFarm.totalStakingBalance()).to.equal(depositAmount);
        });

        it("Should reject deposits of 0 amount", async function () {
            await expect(tokenFarm.connect(user1).deposit(0))
                .to.be.revertedWith("TokenFarm: amount must be greater than 0");
        });

        it("Should reject deposits without approval", async function () {
            const depositAmount = ethers.parseEther("100");
            await expect(tokenFarm.connect(user1).deposit(depositAmount))
                .to.be.reverted;
        });
    });

    describe("Multiple Users Staking", function () {
        beforeEach(async function () {
            // User1 deposita 100 tokens
            const amount1 = ethers.parseEther("100");
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), amount1);
            await tokenFarm.connect(user1).deposit(amount1);

            // User2 deposita 300 tokens
            const amount2 = ethers.parseEther("300");
            await lpToken.connect(user2).approve(await tokenFarm.getAddress(), amount2);
            await tokenFarm.connect(user2).deposit(amount2);
        });

        it("Should distribute rewards proportionally", async function () {
            // Total staking: 400 tokens (User1: 100 = 25%, User2: 300 = 75%)
            expect(await tokenFarm.totalStakingBalance()).to.equal(ethers.parseEther("400"));

            // Avanzar algunos bloques
            await ethers.provider.send("hardhat_mine", ["0x0A"]); // 10 bloques

            // Distribuir recompensas
            await tokenFarm.distributeRewardsAll();

            // Verificar recompensas proporcionales
            const user1Rewards = await tokenFarm.calculatePendingRewards(user1.address);
            const user2Rewards = await tokenFarm.calculatePendingRewards(user2.address);

            // User1 debería tener ~25% de las recompensas totales
            // User2 debería tener ~75% de las recompensas totales
            const totalRewards = user1Rewards + user2Rewards;

            if (totalRewards > 0) {
                const user1Percentage = (user1Rewards * 100n) / totalRewards;
                const user2Percentage = (user2Rewards * 100n) / totalRewards;

                // Permitir un rango más amplio debido a las variaciones en los bloques
                expect(user1Percentage).to.be.closeTo(25n, 5n);
                expect(user2Percentage).to.be.closeTo(75n, 5n);
            }
        });
    });

    describe("Claim Rewards", function () {
        beforeEach(async function () {
            // User1 deposita tokens
            const depositAmount = ethers.parseEther("100");
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), depositAmount);
            await tokenFarm.connect(user1).deposit(depositAmount);

            // Avanzar bloques para generar recompensas
            await ethers.provider.send("hardhat_mine", ["0x05"]); // 5 bloques
        });

        it("Should allow users to claim rewards", async function () {
            const initialBalance = await dappToken.balanceOf(user1.address);

            await expect(tokenFarm.connect(user1).claimRewards())
                .to.emit(tokenFarm, "RewardsClaimed");

            const finalBalance = await dappToken.balanceOf(user1.address);
            expect(finalBalance).to.be.gt(initialBalance);
        });

        it("Should apply withdrawal fee correctly", async function () {
            const initialBalance = await dappToken.balanceOf(user1.address);
            const initialCollectedFees = await tokenFarm.collectedFees();

            await tokenFarm.connect(user1).claimRewards();

            const finalBalance = await dappToken.balanceOf(user1.address);
            const finalCollectedFees = await tokenFarm.collectedFees();

            const actualReward = finalBalance - initialBalance;
            const feeCollected = finalCollectedFees - initialCollectedFees;

            // Verificar que se cobraron fees y se transfirieron recompensas
            expect(actualReward).to.be.gt(0);
            expect(feeCollected).to.be.gt(0);

            // Verificar que la proporción de fee es correcta (1%)
            const totalRewardWithFee = actualReward + feeCollected;
            const feePercentage = (feeCollected * 10000n) / totalRewardWithFee;
            expect(feePercentage).to.be.closeTo(100n, 10n); // 1% ± 0.1%
        });

        it("Should reject claim when no rewards", async function () {
            await expect(tokenFarm.connect(user2).claimRewards())
                .to.be.revertedWith("TokenFarm: no pending rewards");
        });
    });

    describe("Withdraw", function () {
        beforeEach(async function () {
            // User1 deposita tokens
            const depositAmount = ethers.parseEther("100");
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), depositAmount);
            await tokenFarm.connect(user1).deposit(depositAmount);
        });

        it("Should allow users to withdraw all staked tokens", async function () {
            const initialLPBalance = await lpToken.balanceOf(user1.address);
            const stakedAmount = ethers.parseEther("100");

            await expect(tokenFarm.connect(user1).withdraw())
                .to.emit(tokenFarm, "Withdraw")
                .withArgs(user1.address, stakedAmount);

            const finalLPBalance = await lpToken.balanceOf(user1.address);
            expect(finalLPBalance).to.equal(initialLPBalance + stakedAmount);

            const userInfo = await tokenFarm.getUserInfo(user1.address);
            expect(userInfo.stakingBalance).to.equal(0);
            expect(userInfo.isStaking).to.be.false;
            expect(await tokenFarm.totalStakingBalance()).to.equal(0);
        });

        it("Should reject withdrawal from non-stakers", async function () {
            await expect(tokenFarm.connect(user2).withdraw())
                .to.be.revertedWith("TokenFarm: caller is not staking");
        });
    });

    describe("Complete Flow", function () {
        it("Should handle full deposit -> claim -> withdraw flow", async function () {
            const depositAmount = ethers.parseEther("100");

            // 1. Depositar
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), depositAmount);
            await tokenFarm.connect(user1).deposit(depositAmount);

            // 2. Generar recompensas
            await ethers.provider.send("hardhat_mine", ["0x0A"]); // 10 bloques

            // 3. Reclamar recompensas
            const initialDappBalance = await dappToken.balanceOf(user1.address);
            await tokenFarm.connect(user1).claimRewards();
            const finalDappBalance = await dappToken.balanceOf(user1.address);

            expect(finalDappBalance).to.be.gt(initialDappBalance);

            // 4. Retirar tokens LP
            const initialLPBalance = await lpToken.balanceOf(user1.address);
            await tokenFarm.connect(user1).withdraw();
            const finalLPBalance = await lpToken.balanceOf(user1.address);

            expect(finalLPBalance).to.equal(initialLPBalance + depositAmount);

            // 5. Verificar que ya no está en staking
            const userInfo = await tokenFarm.getUserInfo(user1.address);
            expect(userInfo.isStaking).to.be.false;
            expect(userInfo.stakingBalance).to.equal(0);
        });
    });

    describe("Owner Functions", function () {
        it("Should allow owner to update reward per block", async function () {
            const newRewardRate = ethers.parseEther("2");

            await expect(tokenFarm.setRewardPerBlock(newRewardRate))
                .to.emit(tokenFarm, "RewardPerBlockUpdated")
                .withArgs(ethers.parseEther("1"), newRewardRate);

            expect(await tokenFarm.rewardPerBlock()).to.equal(newRewardRate);
        });

        it("Should reject reward rate change from non-owner", async function () {
            await expect(tokenFarm.connect(user1).setRewardPerBlock(ethers.parseEther("2")))
                .to.be.revertedWith("TokenFarm: caller is not the owner");
        });

        it("Should allow owner to update withdrawal fee", async function () {
            const newFee = 200; // 2%

            await expect(tokenFarm.setWithdrawalFee(newFee))
                .to.emit(tokenFarm, "WithdrawalFeeUpdated")
                .withArgs(100, newFee);

            expect(await tokenFarm.withdrawalFee()).to.equal(newFee);
        });

        it("Should reject fee higher than maximum", async function () {
            await expect(tokenFarm.setWithdrawalFee(1001)) // > 10%
                .to.be.revertedWith("TokenFarm: fee too high");
        });

        it("Should allow owner to withdraw collected fees", async function () {
            // Generar algunas comisiones primero
            const depositAmount = ethers.parseEther("100");
            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), depositAmount);
            await tokenFarm.connect(user1).deposit(depositAmount);

            await ethers.provider.send("hardhat_mine", ["0x05"]);
            await tokenFarm.connect(user1).claimRewards();

            const collectedFees = await tokenFarm.collectedFees();
            expect(collectedFees).to.be.gt(0);

            const initialOwnerBalance = await dappToken.balanceOf(owner.address);

            await expect(tokenFarm.withdrawFees())
                .to.emit(tokenFarm, "FeesWithdrawn")
                .withArgs(owner.address, collectedFees);

            const finalOwnerBalance = await dappToken.balanceOf(owner.address);
            expect(finalOwnerBalance).to.equal(initialOwnerBalance + collectedFees);
            expect(await tokenFarm.collectedFees()).to.equal(0);
        });
    });

    describe("Edge Cases", function () {
        it("Should handle rewards calculation when total staking is 0", async function () {
            const pendingRewards = await tokenFarm.calculatePendingRewards(user1.address);
            expect(pendingRewards).to.equal(0);
        });

        it("Should handle multiple deposits from same user", async function () {
            const amount1 = ethers.parseEther("50");
            const amount2 = ethers.parseEther("50");

            await lpToken.connect(user1).approve(await tokenFarm.getAddress(), amount1 + amount2);

            await tokenFarm.connect(user1).deposit(amount1);
            await tokenFarm.connect(user1).deposit(amount2);

            const userInfo = await tokenFarm.getUserInfo(user1.address);
            expect(userInfo.stakingBalance).to.equal(amount1 + amount2);
        });
    });
});
