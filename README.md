# Finance Request Tracker

A Google Apps Script web app that manages **Purchase Requests (PRF)** and **Travel Requests (TRF)** from request to payment, using a Google Sheet as the database.

▶ **Demo video:** [demo/Finance_Request_Tracker_Demo.mp4](demo/Finance_Request_Tracker_Demo.mp4)
(An animated HTML version is in `demo/feature-demo.html`.)

## Features

- **Roles:** Requestor, Approver and Admin, each seeing only what they should. Sign in with name or email plus a PIN.
- **New request:** purchase and travel forms with required-field checks, fields that appear only when needed (sole-source justification, multi-city or return journey) and a rule that fund allocation totals 100%.
- **Automatic fields:** request number (for example `PRF-2627-0001`), date, month, financial year and location code.
- **Approval:** approvers see requests addressed to their email and can Approve, Reject or ask for Clarification with comments. The decision date is stamped automatically and the requestor can no longer edit after a decision.
- **Admin tracking:** bid analysis, PO, acknowledgement, delivery, invoice and payment, with an admin-progress bar, Today buttons and an Incomplete-only filter.
- **Dashboard:** KPIs, status donuts, requests per month, PRF pipeline, budget and value by project and open-request ageing. Click any chart element to see those requests.
- **Automated metrics:** days from request to PRF received, bid analysis, PO release and closure.
- **Search, filter and CSV export** by financial year.
- **Import** from Excel or CSV. Columns are matched automatically and existing rows are updated by request number.
- **User management** and an **Audit_Log** sheet that records every create, update and import.

## Project structure

```
src/
  Code.gs           server code (Apps Script)
  Index.html        web app front end
  appsscript.json   manifest
demo/
  Finance_Request_Tracker_Demo.mp4   75-second feature demo
  feature-demo.html                  animated version of the demo
```

## Setup

1. Create a new **Google Sheet**, then open **Extensions → Apps Script**.
2. Create `Code.gs` and `Index.html` (HTML file named exactly `Index`) and paste in the contents of `src/Code.gs` and `src/Index.html`.
3. Run `setup()` once and approve the permissions. It creates the sheets `PRF`, `TRF`, `Users` and `Audit_Log` and adds a first admin. Open **Executions** or the log to see the login (`admin@example.com` and a random PIN).
4. **Deploy → New deployment → Web app.** The included `appsscript.json` sets it to run as the person who deploys it and to be reachable by anyone with the link. Copy the web app URL.
5. Sign in, open **Users**, add your people and **change the admin PIN and email**.

If you cannot sign in, run `resetAdminPin()` from the editor. It sets the admin PIN to `1234`, so change it straight away.

### Using clasp (optional)

```
npm i -g @google/clasp
clasp login
clasp clone <SCRIPT_ID> --rootDir src     # or: clasp create --type sheets --rootDir src
clasp push
```

`.clasp.json` is git-ignored because it contains your script ID.

## Configuration

- Dropdown options are at the top of `Code.gs`, under `EDIT DROPDOWN OPTIONS HERE`.
- The time zone is set in `TZ` (`Asia/Kolkata`) and in `appsscript.json`.
- Fields are defined in the `CFG` object. Each entry is `key|Label|type|required|options|showIf`.

## Security notes

- PINs are stored as SHA-256 hashes in the `Users` sheet. A 4-digit PIN is weak, so keep access to the sheet and the web app limited.
- Sessions expire after 6 hours.
- The manifest sets web app access to `ANYONE_ANONYMOUS`, so anyone with the URL can reach the sign-in page and the PIN is the only protection. Keep the URL private, use strong PINs and review the `Audit_Log` sheet regularly.
- Do not commit exported sheets or any real request data. `.gitignore` excludes `.xlsx` and `.csv` files.
