"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
const connect_1 = require("./database/connect");
let server = null;
let shuttingDown = false;
async function shutdown(signal) {
    if (shuttingDown) {
        return;
    }
    shuttingDown = true;
    console.log(`${signal} received, shutting down gracefully...`);
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server?.close((error) => {
                    if (error) {
                        reject(error);
                        return;
                    }
                    resolve();
                });
            });
        }
        await (0, connect_1.disconnectDatabase)();
        console.log('Graceful shutdown completed.');
        process.exit(0);
    }
    catch (error) {
        console.error('Error during graceful shutdown', error);
        process.exit(1);
    }
}
async function start() {
    const app = await (0, app_1.createApp)();
    server = app.listen(env_1.config.port, () => {
        console.log(`Nokta Academy backend running on http://localhost:${env_1.config.port}`);
    });
}
start().catch((error) => {
    console.error('Server startup failed', error);
    process.exit(1);
});
process.on('SIGINT', () => {
    void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
});
