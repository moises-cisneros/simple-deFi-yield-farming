const { ethers } = require("ethers");
const fs = require("fs");
require("dotenv").config();

async function main() {
    try {
        const privateKey = process.env.PRIVATE_KEY;

        if (!privateKey) {
            console.log("❌ No se encontró PRIVATE_KEY en el archivo .env");
            console.log("💡 Ejecuta 'yarn generate' para crear una nueva wallet");
            return;
        }

        // Crear wallet desde clave privada
        const wallet = new ethers.Wallet(privateKey);

        console.log("🔍 Información de la cuenta configurada:\n");
        console.log("📍 Dirección:", wallet.address);

        // Verificar balance en red local (si está disponible)
        try {
            const localProvider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
            const localBalance = await localProvider.getBalance(wallet.address);
            console.log("💰 Balance Local:", ethers.formatEther(localBalance), "ETH");
        } catch (error) {
            console.log("💰 Balance Local: No disponible (nodo local no iniciado)");
        }

        // Verificar balance en Sepolia (si RPC está configurado)
        const sepoliaRpc = process.env.SEPOLIA_RPC_URL;
        if (sepoliaRpc && sepoliaRpc !== "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID") {
            try {
                const sepoliaProvider = new ethers.JsonRpcProvider(sepoliaRpc);
                const sepoliaBalance = await sepoliaProvider.getBalance(wallet.address);
                console.log("🌐 Balance Sepolia:", ethers.formatEther(sepoliaBalance), "ETH");

                if (parseFloat(ethers.formatEther(sepoliaBalance)) === 0) {
                    console.log("⚠️  Para desplegar en Sepolia necesitas ETH de testnet");
                    console.log("🚰 Puedes obtener ETH gratis en: https://sepoliafaucet.com/");
                }
            } catch (error) {
                console.log("🌐 Balance Sepolia: Error conectando a la red");
            }
        } else {
            console.log("🌐 Balance Sepolia: RPC no configurado");
            console.log("💡 Configura SEPOLIA_RPC_URL en tu archivo .env");
        }

        console.log("\n📋 Variables de entorno necesarias:");
        console.log("✅ PRIVATE_KEY:", privateKey ? "Configurada" : "❌ Faltante");
        console.log("✅ SEPOLIA_RPC_URL:", sepoliaRpc && sepoliaRpc !== "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID" ? "Configurada" : "❌ Faltante");
        console.log("✅ ETHERSCAN_API_KEY:", process.env.ETHERSCAN_API_KEY ? "Configurada" : "❌ Faltante (opcional)");

    } catch (error) {
        console.error("❌ Error verificando cuenta:", error.message);
    }
}

main();
