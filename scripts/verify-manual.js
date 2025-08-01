const { run } = require("hardhat");

async function main() {
    // Puedes cambiar estas direcciones por las de tus contratos desplegados
    const contracts = {
        dappToken: {
            address: "0xTU_DAPP_TOKEN_ADDRESS",
            constructorArgs: ["0xTU_DEPLOYER_ADDRESS"]
        },
        lpToken: {
            address: "0xTU_LP_TOKEN_ADDRESS", 
            constructorArgs: ["0xTU_DEPLOYER_ADDRESS"]
        },
        tokenFarm: {
            address: "0xTU_TOKEN_FARM_ADDRESS",
            constructorArgs: ["0xTU_DAPP_TOKEN_ADDRESS", "0xTU_LP_TOKEN_ADDRESS"]
        }
    };

    console.log("🔍 Verificación manual de contratos");
    console.log("📝 Edita este script con las direcciones correctas antes de ejecutar\n");

    // Verificar cada contrato
    for (const [name, contract] of Object.entries(contracts)) {
        if (contract.address.startsWith("0xTU_")) {
            console.log(`⚠️  ${name}: Dirección no configurada (${contract.address})`);
            continue;
        }

        console.log(`🔄 Verificando ${name} en ${contract.address}...`);
        
        try {
            await run("verify:verify", {
                address: contract.address,
                constructorArguments: contract.constructorArgs,
            });
            console.log(`✅ ${name} verificado exitosamente!`);
        } catch (error) {
            if (error.message.toLowerCase().includes("already verified")) {
                console.log(`✅ ${name} ya está verificado`);
            } else {
                console.log(`❌ Error verificando ${name}:`, error.message);
            }
        }
    }

    console.log("\n📋 Para usar este script:");
    console.log("1. Edita las direcciones en scripts/verify-manual.js");
    console.log("2. Ejecuta: npx hardhat run scripts/verify-manual.js --network sepolia");
}

main().catch((error) => {
    console.error("❌ Error:", error);
    process.exitCode = 1;
});
