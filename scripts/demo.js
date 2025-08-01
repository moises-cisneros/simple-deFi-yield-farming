const { ethers } = require("hardhat");

async function main() {
    console.log("🌾 Demo del Token Farm DeFi\n");

    const [deployer, user1, user2] = await ethers.getSigners();

    // Desplegar contratos frescos para la demo
    console.log("📦 Desplegando contratos para la demo...");

    const DappToken = await ethers.getContractFactory("DAppToken");
    const dappToken = await DappToken.deploy(deployer.address);
    await dappToken.waitForDeployment();

    const LPToken = await ethers.getContractFactory("LPToken");
    const lpToken = await LPToken.deploy(deployer.address);
    await lpToken.waitForDeployment();

    const TokenFarm = await ethers.getContractFactory("TokenFarm");
    const tokenFarm = await TokenFarm.deploy(await dappToken.getAddress(), await lpToken.getAddress());
    await tokenFarm.waitForDeployment();

    // Transferir ownership del DappToken al TokenFarm
    await dappToken.transferOwnership(await tokenFarm.getAddress());

    console.log("✅ Contratos desplegados:");
    console.log("📍 DApp Token:", await dappToken.getAddress());
    console.log("📍 LP Token:", await lpToken.getAddress());
    console.log("� Token Farm:", await tokenFarm.getAddress());

    // Mintear LP tokens para la demo
    await lpToken.mint(user1.address, ethers.parseEther("200"));
    await lpToken.mint(user2.address, ethers.parseEther("300"));

    console.log("\n💰 Balances iniciales:");
    console.log("User1 LP tokens:", ethers.formatEther(await lpToken.balanceOf(user1.address)));
    console.log("User2 LP tokens:", ethers.formatEther(await lpToken.balanceOf(user2.address)));

    // User1 deposita 100 LP tokens
    console.log("\n👤 User1 deposita 100 LP tokens...");
    await lpToken.connect(user1).approve(await tokenFarm.getAddress(), ethers.parseEther("100"));
    await tokenFarm.connect(user1).deposit(ethers.parseEther("100"));

    console.log("✅ User1 staking balance:", ethers.formatEther((await tokenFarm.getUserInfo(user1.address)).stakingBalance));

    // User2 deposita 300 LP tokens
    console.log("\n👤 User2 deposita 300 LP tokens...");
    await lpToken.connect(user2).approve(await tokenFarm.getAddress(), ethers.parseEther("300"));
    await tokenFarm.connect(user2).deposit(ethers.parseEther("300"));

    console.log("✅ User2 staking balance:", ethers.formatEther((await tokenFarm.getUserInfo(user2.address)).stakingBalance));
    console.log("📊 Total staking:", ethers.formatEther(await tokenFarm.totalStakingBalance()));

    // Simular el paso del tiempo (minando bloques)
    console.log("\n⏰ Simulando el paso del tiempo (10 bloques)...");
    await ethers.provider.send("hardhat_mine", ["0x0A"]);

    // Distribuir recompensas
    console.log("\n🎁 Distribuyendo recompensas...");
    await tokenFarm.distributeRewardsAll();

    console.log("💎 User1 recompensas pendientes:", ethers.formatEther(await tokenFarm.calculatePendingRewards(user1.address)));
    console.log("💎 User2 recompensas pendientes:", ethers.formatEther(await tokenFarm.calculatePendingRewards(user2.address)));

    // User1 reclama recompensas
    console.log("\n💰 User1 reclama recompensas...");
    const user1InitialDappBalance = await dappToken.balanceOf(user1.address);
    await tokenFarm.connect(user1).claimRewards();
    const user1FinalDappBalance = await dappToken.balanceOf(user1.address);

    console.log("✅ User1 recibió:", ethers.formatEther(user1FinalDappBalance - user1InitialDappBalance), "DAPP tokens");
    console.log("💸 Comisiones acumuladas:", ethers.formatEther(await tokenFarm.collectedFees()));

    // Cambiar la tasa de recompensas (Bonus 4)
    console.log("\n⚙️ Cambiando tasa de recompensas a 2 tokens por bloque...");
    await tokenFarm.setRewardPerBlock(ethers.parseEther("2"));
    console.log("✅ Nueva tasa:", ethers.formatEther(await tokenFarm.rewardPerBlock()), "tokens por bloque");

    // Simular más tiempo
    console.log("\n⏰ Simulando más tiempo (5 bloques con nueva tasa)...");
    await ethers.provider.send("hardhat_mine", ["0x05"]);

    // User2 reclama recompensas
    console.log("\n💰 User2 reclama recompensas...");
    const user2InitialDappBalance = await dappToken.balanceOf(user2.address);
    await tokenFarm.connect(user2).claimRewards();
    const user2FinalDappBalance = await dappToken.balanceOf(user2.address);

    console.log("✅ User2 recibió:", ethers.formatEther(user2FinalDappBalance - user2InitialDappBalance), "DAPP tokens");

    // Owner retira comisiones
    console.log("\n💸 Owner retira comisiones acumuladas...");
    const ownerInitialBalance = await dappToken.balanceOf(deployer.address);
    await tokenFarm.withdrawFees();
    const ownerFinalBalance = await dappToken.balanceOf(deployer.address);

    console.log("✅ Owner recibió:", ethers.formatEther(ownerFinalBalance - ownerInitialBalance), "DAPP tokens en comisiones");

    // User1 retira todo
    console.log("\n📤 User1 retira todo su staking...");
    const user1InitialLPBalance = await lpToken.balanceOf(user1.address);
    await tokenFarm.connect(user1).withdraw();
    const user1FinalLPBalance = await lpToken.balanceOf(user1.address);

    console.log("✅ User1 recuperó:", ethers.formatEther(user1FinalLPBalance - user1InitialLPBalance), "LP tokens");

    console.log("\n📊 Resumen final:");
    console.log("Total staking restante:", ethers.formatEther(await tokenFarm.totalStakingBalance()));
    console.log("User1 DAPP balance:", ethers.formatEther(await dappToken.balanceOf(user1.address)));
    console.log("User2 DAPP balance:", ethers.formatEther(await dappToken.balanceOf(user2.address)));
    console.log("User2 sigue en staking:", (await tokenFarm.getUserInfo(user2.address)).isStaking);

    console.log("\n🎉 Demo completada exitosamente!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });