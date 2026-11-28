import 'dotenv/config';

const setting = {
    // ── Bot Instance Identity ───────────────────────────────────────────
    botId: process.env.BOT_ID || "default",
    name: process.env.BOT_NAME || "MyBot",
    owner: (process.env.OWNER_NUMBERS || process.env.OWNER_NUMBER || "").split(",").map(v => v.trim()).filter(Boolean),
    prefixes: (process.env.PREFIXES || "!.#/-").split(""),
    pairingNumber: process.env.PAIRING_NUMBER || "",

    // ── Spam Filter ─────────────────────────────────────────────────────
    spamDelay: Number(process.env.SPAM_DELAY) || 3000, // ms cooldown per chat

    // ── Phone Number Normalization ──────────────────────────────────
    // Saudi Arabia is the default; override with DEFAULT_COUNTRY_CODE if needed.
    defaultCountryCode: process.env.DEFAULT_COUNTRY_CODE || "966",

    // ── Cleanup ─────────────────────────────────────────────────────────
    tempDir: `./temp/${process.env.BOT_ID || "default"}`,
    cleanupInterval: 10 * 60 * 1000,
    fileExpiry: 30 * 60 * 1000,
    replyHandlerExpiry: 15 * 60 * 1000,
    claimsPurgeAge: 5 * 60 * 1000,
    vacuumInterval: 30 * 60 * 1000,
};

export default setting;