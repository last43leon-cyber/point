/**
 * PM2 Ecosystem Configuration
 *
 * Each bot gets its own BOT_ID, session folder, and config.
 * Keep private owner and pairing numbers in the untracked .env file.
 *
 * Usage:
 *   pm2 start ecosystem.config.cjs
 *   pm2 logs bot1
 *   pm2 restart bot1
 */
module.exports = {
  apps: [
    {
      name: "bot1",
      script: "./index.js",
      node_args: "--experimental-vm-modules",
      env: {
        BOT_ID: "bot1",
        BOT_NAME: "Leon",
        PREFIXES: "!.#/-",
        SPAM_DELAY: "5000",
      },
    },
  ],
};
