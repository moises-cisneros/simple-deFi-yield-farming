const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
    const [deployer] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();

    console.log("🚀 Desplegando contratos DeFi Yield Farming...\n");
    console.log("🏗️  Red:", network.name);
    console.log("📍 Cuenta de deploy:", deployer.address);

    // Verificar balance
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH");

    if (parseFloat(ethers.formatEther(balance)) === 0) {
        console.log("❌ Balance insuficiente para el deploy");
        if (network.name === "sepolia") {
            console.log("🚰 Obtén ETH de Sepolia en: https://sepoliafaucet.com/");
        }
        return;
    }

    try {
        console.log("\n📦 Desplegando DApp Token...");
        const DappToken = await ethers.getContractFactory("DAppToken");
        const dappToken = await DappToken.deploy(deployer.address);
        await dappToken.waitForDeployment();
        const dappTokenAddress = await dappToken.getAddress();
        console.log("✅ DApp Token desplegado en:", dappTokenAddress);

        console.log("\n📦 Desplegando LP Token...");
        const LPToken = await ethers.getContractFactory("LPToken");
        const lpToken = await LPToken.deploy(deployer.address);
        await lpToken.waitForDeployment();
        const lpTokenAddress = await lpToken.getAddress();
        console.log("✅ LP Token desplegado en:", lpTokenAddress);

        console.log("\n📦 Desplegando Token Farm...");
        const TokenFarm = await ethers.getContractFactory("TokenFarm");
        const tokenFarm = await TokenFarm.deploy(dappTokenAddress, lpTokenAddress);
        await tokenFarm.waitForDeployment();
        const tokenFarmAddress = await tokenFarm.getAddress();
        console.log("✅ Token Farm desplegado en:", tokenFarmAddress);

        // Configurar permisos
        console.log("\n⚙️ Configurando permisos...");

        // Transferir ownership del DappToken al TokenFarm para que pueda mintear recompensas
        await dappToken.transferOwnership(tokenFarmAddress);
        console.log("✅ Ownership de DApp Token transferido al Token Farm");

        // Mintear tokens LP para testing (solo en redes de desarrollo)
        if (network.name === "hardhat" || network.name === "localhost") {
            console.log("\n🪙 Minteando tokens LP para testing...");
            const testAmount = ethers.parseEther("1000");
            await lpToken.mint(deployer.address, testAmount);
            console.log("✅ Minteados", ethers.formatEther(testAmount), "LP tokens para testing");
        }

        // Guardar direcciones del deploy
        const deployInfo = {
            network: network.name,
            chainId: network.chainId.toString(),
            deployer: deployer.address,
            contracts: {
                DAppToken: {
                    address: dappTokenAddress,
                    name: "DApp Token",
                    symbol: "DAPP"
                },
                LPToken: {
                    address: lpTokenAddress,
                    name: "LP Token",
                    symbol: "LPT"
                },
                TokenFarm: {
                    address: tokenFarmAddress,
                    name: "Proportional Token Farm",
                    rewardPerBlock: "1000000000000000000" // 1e18
                }
            },
            deployedAt: new Date().toISOString()
        };

        const deploysDir = "./deploys";
        if (!fs.existsSync(deploysDir)) {
            fs.mkdirSync(deploysDir);
        }

        const deployFile = `${deploysDir}/${network.name}-${Date.now()}.json`;
        fs.writeFileSync(deployFile, JSON.stringify(deployInfo, null, 2));

        console.log("\n📄 Información del deploy guardada en:", deployFile);

        console.log("\n🎯 Resumen del Deploy:");
        console.log("📍 DApp Token:", dappTokenAddress);
        console.log("📍 LP Token:", lpTokenAddress);
        console.log("📍 Token Farm:", tokenFarmAddress);

        // Verificar contratos en Etherscan si es red pública
        if (network.name === "sepolia" && process.env.ETHERSCAN_API_KEY) {
            console.log("\n🔍 Iniciando verificación automática en Etherscan...");
            console.log("⏳ Esperando unos segundos para que se propague el deploy...");
            
            // Esperar un poco para que se propague el deploy
            await new Promise(resolve => setTimeout(resolve, 10000));
            
            try {
                const { run } = require("hardhat");
                
                console.log("🔄 Verificando DApp Token...");
                await run("verify:verify", {
                    address: dappTokenAddress,
                    constructorArguments: [deployer.address],
                    contract: "contracts/DappToken.sol:DAppToken",
                });
                
                console.log("🔄 Verificando LP Token...");
                await run("verify:verify", {
                    address: lpTokenAddress,
                    constructorArguments: [deployer.address],
                    contract: "contracts/LPToken.sol:LPToken",
                });
                
                console.log("🔄 Verificando Token Farm...");
                await run("verify:verify", {
                    address: tokenFarmAddress,
                    constructorArguments: [dappTokenAddress, lpTokenAddress],
                    contract: "contracts/TokenFarm.sol:TokenFarm",
                });
                
                console.log("\n✅ Contratos verificados exitosamente!");
                console.log("\n🔗 Enlaces de Etherscan:");
                console.log(`📍 DApp Token: https://sepolia.etherscan.io/address/${dappTokenAddress}`);
                console.log(`📍 LP Token: https://sepolia.etherscan.io/address/${lpTokenAddress}`);
                console.log(`📍 Token Farm: https://sepolia.etherscan.io/address/${tokenFarmAddress}`);
                
            } catch (verifyError) {
                console.log("\n⚠️  Error en verificación automática:", verifyError.message);
                console.log("🔧 Puedes verificar manualmente con:");
                console.log(`   yarn verify --network sepolia`);
                console.log("\n💡 Comandos individuales:");
                console.log(`   npx hardhat verify --network sepolia ${dappTokenAddress} "${deployer.address}"`);
                console.log(`   npx hardhat verify --network sepolia ${lpTokenAddress} "${deployer.address}"`);
                console.log(`   npx hardhat verify --network sepolia ${tokenFarmAddress} "${dappTokenAddress}" "${lpTokenAddress}"`);
            }
        } else if (network.name === "sepolia") {
            console.log("\n🔧 Para verificar los contratos en Etherscan:");
            console.log("   1. Configura ETHERSCAN_API_KEY en .env");
            console.log(`   2. Ejecuta: yarn verify --network sepolia`);
        }

    } catch (error) {
        console.error("❌ Error desplegando contratos:", error);
        process.exit(1);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });