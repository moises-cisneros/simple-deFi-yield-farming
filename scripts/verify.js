const { ethers, network, run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log(`🔍 Verificando contratos en ${network.name}...\n`);

    // Verificar que no sea red local
    if (network.name === "hardhat" || network.name === "localhost") {
        console.log("⚠️  La verificación no está disponible para redes locales");
        console.log("💡 Usa '--network sepolia' para verificar en exploradores públicos");
        process.exit(0);
    }

    // Verificar que exista API key
    if (!process.env.ETHERSCAN_API_KEY) {
        console.error("❌ ETHERSCAN_API_KEY no está configurado en .env");
        console.log("💡 Agrega tu API key de Etherscan al archivo .env:");
        console.log("   ETHERSCAN_API_KEY=tu_api_key_aqui");
        process.exit(1);
    }

    // Buscar el archivo de deploy más reciente
    const deploysDir = path.join(__dirname, "..", "deploys");

    if (!fs.existsSync(deploysDir)) {
        console.error(`❌ No se encontró la carpeta de deploys: ${deploysDir}`);
        console.log("💡 Ejecuta primero el deploy en esta red:");
        console.log(`   yarn deploy --network ${network.name}`);
        process.exit(1);
    }

    const deployFiles = fs.readdirSync(deploysDir)
        .filter(f => f.startsWith(`${network.name}-`) && f.endsWith('.json'))
        .sort();

    if (deployFiles.length === 0) {
        console.error(`❌ No se encontró archivo de deployment para ${network.name}`);
        console.log("💡 Ejecuta primero el deploy en esta red:");
        console.log(`   yarn deploy --network ${network.name}`);
        process.exit(1);
    }

    const latestDeployFile = deployFiles[deployFiles.length - 1];
    const deploymentPath = path.join(deploysDir, latestDeployFile);

    console.log(`📂 Usando deployment: ${latestDeployFile}`);

    const deploymentData = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
    const { contracts, deployer } = deploymentData;

    if (!contracts || !deployer) {
        console.error("❌ Formato de deployment inválido");
        process.exit(1);
    }

    console.log(`👤 Deployer: ${deployer}`);
    console.log(`📍 Contratos a verificar: ${Object.keys(contracts).length}\n`);

    try {
        // Verificar DApp Token
        if (contracts.DAppToken) {
            console.log("🔄 Verificando DApp Token...");
            await verifyContract(
                contracts.DAppToken.address,
                [deployer], // constructor args: initial owner
                "DApp Token",
                "contracts/DappToken.sol:DAppToken"
            );

            // Delay para evitar rate limit
            console.log("⏳ Esperando para evitar rate limit...");
            await new Promise(resolve => setTimeout(resolve, 3000));
        }

        // Verificar LP Token  
        if (contracts.LPToken) {
            console.log("🔄 Verificando LP Token...");
            await verifyContract(
                contracts.LPToken.address,
                [deployer], // constructor args: initial owner
                "LP Token",
                "contracts/LPToken.sol:LPToken"
            );

            // Delay para evitar rate limit
            console.log("⏳ Esperando para evitar rate limit...");
            await new Promise(resolve => setTimeout(resolve, 3000));
        }

        // Verificar Token Farm
        if (contracts.TokenFarm) {
            console.log("🔄 Verificando Token Farm...");
            await verifyContract(
                contracts.TokenFarm.address,
                [contracts.DAppToken.address, contracts.LPToken.address], // constructor args: dappToken, lpToken
                "Token Farm",
                "contracts/TokenFarm.sol:TokenFarm"
            );
        } console.log("\n✅ Verificación completada exitosamente!");
        console.log("\n🔗 Enlaces a Etherscan:");

        Object.entries(contracts).forEach(([name, contract]) => {
            const explorerUrl = getExplorerUrl(network.name, contract.address);
            console.log(`   ${name}: ${explorerUrl}`);
        });

    } catch (error) {
        console.error("❌ Error durante la verificación:", error.message);
        console.log("\n💡 Posibles soluciones:");
        console.log("   1. Verifica que ETHERSCAN_API_KEY esté configurado correctamente");
        console.log("   2. Espera unos minutos después del deploy antes de verificar");
        console.log("   3. Asegúrate de estar en la red correcta");
        console.log("   4. Verifica que los contratos estén desplegados correctamente");
        process.exit(1);
    }
}

async function verifyContract(address, constructorArguments, contractName, contractPath) {
    try {
        console.log(`   📍 Dirección: ${address}`);
        console.log(`   🔧 Constructor args:`, constructorArguments);
        console.log(`   📄 Contract path: ${contractPath}`);

        await run("verify:verify", {
            address: address,
            constructorArguments: constructorArguments,
            contract: contractPath,
        });

        console.log(`   ✅ ${contractName} verificado exitosamente!\n`);

    } catch (error) {
        if (error.message.toLowerCase().includes("already verified")) {
            console.log(`   ✅ ${contractName} ya está verificado\n`);
        } else {
            console.error(`   ❌ Error verificando ${contractName}:`, error.message);
            throw error;
        }
    }
} function getExplorerUrl(networkName, address) {
    switch (networkName) {
        case 'sepolia':
            return `https://sepolia.etherscan.io/address/${address}`;
        case 'mainnet':
            return `https://etherscan.io/address/${address}`;
        default:
            return `Explorador no configurado para ${networkName}`;
    }
}

main().catch((error) => {
    console.error("❌ Error:", error);
    process.exitCode = 1;
});
