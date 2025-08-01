const { ethers } = require("ethers");
const fs = require("fs");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer);
        });
    });
}

async function main() {
    try {
        console.log("🔐 Generando nueva wallet...\n");

        // Generar wallet aleatoria
        const wallet = ethers.Wallet.createRandom();

        console.log("✅ Wallet generada exitosamente!");
        console.log("📍 Dirección:", wallet.address);
        console.log("🔑 Clave privada:", wallet.privateKey);
        console.log("🗝️  Mnemonic:", wallet.mnemonic.phrase);

        // Preguntar si desea guardar la información
        const saveInfo = await askQuestion("\n¿Deseas guardar la información de la wallet? (y/n): ");

        if (saveInfo.toLowerCase() === 'y' || saveInfo.toLowerCase() === 'yes') {
            const password = await askQuestion("Ingresa una contraseña para encriptar la wallet: ");

            // Encriptar la wallet
            const encryptedWallet = await wallet.encrypt(password);

            // Crear archivo de configuración
            const walletInfo = {
                address: wallet.address,
                encryptedWallet: encryptedWallet,
                mnemonic: wallet.mnemonic.phrase,
                createdAt: new Date().toISOString()
            };

            // Guardar información encriptada
            fs.writeFileSync('./wallet-info.json', JSON.stringify(walletInfo, null, 2));

            // Crear archivo .env de ejemplo
            const envExample = `# Configuración de la wallet
PRIVATE_KEY=${wallet.privateKey}
WALLET_ADDRESS=${wallet.address}
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY
`;

            fs.writeFileSync('./.env.example', envExample);

            console.log("\n✅ Información guardada en:");
            console.log("📄 wallet-info.json (información encriptada)");
            console.log("📄 .env.example (plantilla de configuración)");
            console.log("\n⚠️  IMPORTANTE:");
            console.log("1. Copia la clave privada a tu archivo .env");
            console.log("2. Nunca compartas tu clave privada");
            console.log("3. Guarda tu mnemonic en un lugar seguro");
            console.log("4. Añade fondos de Sepolia ETH a tu wallet para el deploy");
        }

        rl.close();
    } catch (error) {
        console.error("❌ Error generando wallet:", error);
        rl.close();
        process.exit(1);
    }
}

main();
