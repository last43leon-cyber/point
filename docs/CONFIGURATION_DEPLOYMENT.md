# Configuration & Deployment Guide

Configuration is loaded from the private, untracked `.env` file or from the process environment.

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `BOT_ID` | `default` | Unique process/session identifier |
| `BOT_NAME` | `Leon` | Bot display name |
| `OWNER_NUMBER` / `OWNER_NUMBERS` | empty | Owner phone number(s), digits with country code |
| `PREFIXES` | `!.#/-` | Command prefixes |
| `PAIRING_NUMBER` | empty | Phone number for pairing-code login; blank uses QR |
| `SPAM_DELAY` | `3000` | Per-chat command cooldown in milliseconds |
| `DEFAULT_COUNTRY_CODE` | `966` | Default country code (Saudi Arabia) for local-format numbers |

## 1. Configure the bot

Copy the example and edit the private file:

```bash
cp .env.example .env
nano .env
```

Set `OWNER_NUMBER` to your own number with country code, for example `9665XXXXXXXX`. Do not commit `.env` or publish real phone numbers.

## 2. Login

### QR code
Run interactively:

```bash
npm start
```

Scan the QR code from WhatsApp > Linked Devices > Link a Device.

### Pairing code
Set `PAIRING_NUMBER` in the private `.env` file, restart the bot, then enter the displayed code in WhatsApp > Linked Devices > Link with phone number instead.

## 3. Run with PM2

The included `ecosystem.config.cjs` contains safe defaults and deliberately does not hardcode an owner number. Private values remain in `.env`.

```bash
npm run pm2
pm2 status
pm2 logs bot1
pm2 restart bot1
```

## 4. Requirements

- Node.js 20 LTS recommended.
- Native build tools and Python are required to compile `better-sqlite3` where a prebuilt binary is unavailable.
- On Debian/Ubuntu: `sudo apt install -y build-essential python3`.
