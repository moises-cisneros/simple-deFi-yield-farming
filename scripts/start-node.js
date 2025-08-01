const { spawn } = require("child_process");

async function main() {
    console.log("🚀 Iniciando nodo local de Hardhat...\n");

    const hardhatNode = spawn("npx", ["hardhat", "node"], {
        stdio: "inherit",
        shell: true
    });

    hardhatNode.on("close", (code) => {
        console.log(`\n🏁 Nodo local terminado con código: ${code}`);
    });

    hardhatNode.on("error", (error) => {
        console.error("❌ Error iniciando nodo local:", error);
    });

    process.on("SIGINT", () => {
        console.log("\n🛑 Cerrando nodo local...");
        hardhatNode.kill("SIGINT");
    });
}

main();
