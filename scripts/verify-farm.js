const { ethers, network, run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log(`🔍 Verificando solo Token Farm en ${network.name}...\n`);
    
    if (network.name === "hardhat" || network.name === "localhost") {
        console.log("⚠️  La verificación no está disponible para redes locales");
        process.exit(0);
    }
    
    if (!process.env.ETHERSCAN_API_KEY) {
        console.error("❌ ETHERSCAN_API_KEY no está configurado en .env");
        process.exit(1);
    }
    
    // Buscar el archivo de deploy más reciente
    const deploysDir = path.join(__dirname, "..", "deploys");
    const deployFiles = fs.readdirSync(deploysDir)
        .filter(f => f.startsWith(`${network.name}-`) && f.endsWith('.json'))
        .sort();
    
    if (deployFiles.length === 0) {
        console.error(`❌ No se encontró archivo de deployment para ${network.name}`);
        process.exit(1);
    }
    
    const latestDeployFile = deployFiles[deployFiles.length - 1];
    const deploymentPath = path.join(deploysDir, latestDeployFile);
    
    console.log(`📂 Usando deployment: ${latestDeployFile}`);
    
    const deploymentData = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
    const { contracts } = deploymentData;
    
    if (!contracts.TokenFarm) {
        console.error("❌ No se encontró TokenFarm en el deployment");
        process.exit(1);
    }
    
    try {
        console.log("🔄 Verificando Token Farm...");
        console.log(`   📍 Dirección: ${contracts.TokenFarm.address}`);
        console.log(`   🔧 Constructor args: [${contracts.DAppToken.address}, ${contracts.LPToken.address}]`);
        
        await run("verify:verify", {
            address: contracts.TokenFarm.address,
            constructorArguments: [contracts.DAppToken.address, contracts.LPToken.address],
            contract: "contracts/TokenFarm.sol:TokenFarm",
        });
        
        console.log("✅ Token Farm verificado exitosamente!");
        console.log(`🔗 Ver en Etherscan: https://sepolia.etherscan.io/address/${contracts.TokenFarm.address}`);
        
    } catch (error) {
        if (error.message.toLowerCase().includes("already verified")) {
            console.log("✅ Token Farm ya está verificado");
        } else {
            console.error("❌ Error verificando Token Farm:", error.message);
            
            if (error.message.includes("rate limit")) {
                console.log("\n💡 El error es por límite de rate limit de Etherscan.");
                console.log("   Espera unos minutos e intenta de nuevo.");
            }
        }
    }
}

main().catch((error) => {
    console.error("❌ Error:", error);
    process.exitCode = 1;
});
