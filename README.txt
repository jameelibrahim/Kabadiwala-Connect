# Kabadiwala Connect demo

## Run it

Open `index.html` directly in a browser, or serve this folder with VS Code Live Server. Direct opening uses the bundled starter JSON data because browsers block `fetch()` and JavaScript modules from `file://` pages. When served locally, the site loads its JSON datasets from `data/`. Both modes save changes in browser localStorage. Use JSON export/import to save and restore updated transaction data. Data is shared only in the same browser profile.

## Demonstration accounts

| Role | Username | Password |
|---|---|---|
| Kabadiwala | `kabadiwala01` | `123456` |
| GreenCycle Recycling | `greencycle` | `123456` |
| EcoScrap Solutions | `ecoscrap` | `123456` |
| Metro Recyclers | `metrorecyclers` | `123456` |

These are public demonstration credentials, not production authentication.

## Five webpages

- `index.html` — login and role routing
- `kabadiwala_module1.html` — material details, illustrative price estimate, history, classification and optional rule check
- `kabadiwala_module2.html` — recycler choice, location, collection requests and price negotiation
- `kabadiwala_module3.html` — lot traceability, UPI details, transaction history and JSON import/export
- `recycler_module.html` — company-filtered requests, accept/decline, handover and manual payment status

Starter materials, prices, recycler listings, demo accounts, sample transactions and traceability rows are in `data/*.json` and bundled into `js/shared.js` for direct `file://` opening. Changes are saved to localStorage. Export JSON to keep an updated copy; importing merges by Lot ID and protects existing Paid/Completed records.

All companies and historical entries are demonstration data. Prices are illustrative; Recycler authorization is unverified. Payment status is manually simulated. The UPI link only opens a payment app when supported; this project does not send or verify money.
