require("./settings");
const connectToWhatsApp = require("./lib/connect");

console.log(`
╔══════════════════════════════╗
║       🚀 TECHX-MD V2         ║
║     Starting WhatsApp Bot    ║
╚══════════════════════════════╝
`);

async function startBot() {
    try {
        await connectToWhatsApp();
    } catch (err) {
        console.error("❌ Failed to start bot:");
        console.error(err);
        process.exit(1);
    }
}

startBot();
