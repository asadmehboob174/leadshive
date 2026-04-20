# LeadHive Chrome Extension

Save B2B leads from any website directly into your LeadHive account.

## Setup

```bash
cd extension
npm install
cp .env.example .env
# Edit .env: set PLASMO_PUBLIC_API_URL=https://app.leadhive.com (or localhost:3000 for dev)
```

## Development

```bash
npm run dev
# Then in Chrome: chrome://extensions → Enable Developer mode → Load unpacked → select build/chrome-mv3-dev/
```

## Build for production

```bash
npm run build
# Creates: build/chrome-mv3-prod/
```

## Build for Firefox

```bash
npm run build:firefox
# Creates: build/firefox-mv2-prod/
```

## Publishing

### Chrome Web Store
1. `npm run package` — creates a .zip
2. Go to [Chrome Developer Console](https://chrome.google.com/webstore/devconsole)
3. Upload the zip (one-time $5 fee)

### Firefox Add-ons
1. `npm run build:firefox`
2. Go to [Firefox Developer Hub](https://addons.mozilla.org/developers)
3. Submit (free)

## Features
- **Popup**: credit balance, recent saves, connect/disconnect API key
- **LinkedIn profiles**: side panel with name/title/company/email + Save button
- **Any website**: floating 🐝 button to save the current company + find email
