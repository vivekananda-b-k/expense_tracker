# Money Tracker

A personal finance app that runs entirely in the browser, with `index.html` as the entry point. It tracks income, expenses, bank accounts, credit cards, loans, money you have lent, investments, gold, property and events, and keeps every rupee reconciled against a transaction ledger. Data is saved on your device and can be backed up to your own Google Sheet.

- Static files: HTML, CSS and JavaScript. No build step, framework or npm packages.
- Currency is Indian rupees (₹), formatted in the Indian grouping style (₹12,34,567).
- Works on phones and desktops, in light and dark mode, and respects the "reduce motion" setting.

---

## Contents

1. [Getting started](#getting-started)
2. [Pages and features](#pages-and-features)
3. [How the numbers fit together](#how-the-numbers-fit-together)
4. [Reconciliation](#reconciliation)
5. [Where data is stored](#where-data-is-stored)
6. [Google Sheet sync](#google-sheet-sync)
7. [Security and privacy](#security-and-privacy)
8. [Reports and exports](#reports-and-exports)
9. [Code layout](#code-layout)
10. [Rules and formulas](#rules-and-formulas)
11. [Limitations](#limitations)
12. [Troubleshooting](#troubleshooting)

---

## Getting started

1. Open `index.html` in a modern browser (Chrome, Edge, Safari or Firefox). To use it on a phone, host the file anywhere that serves static files, or open it from your device.
2. Enter a user ID and your Google Sheet key. Choose **Use offline** to work on this device only. The user ID labels audit entries; there is no separate app password.
3. Add your **bank accounts** first. Then add income on **This month**, and add cards, loans, investments and events as needed.
4. Use the menu pill at the bottom of the screen to move between pages.

Nothing is installed and nothing leaves your device unless you unlock Google Sheet sync (or refresh mutual fund prices, see below).

**Network use**

| Purpose | Service | When |
|---|---|---|
| Backup and multi-device sync | Your Google Apps Script web app (the address is the `SYNC_URL` constant in `js/sync.js`) | Only after you enter your Google Sheet key |
| Mutual fund NAV refresh | `api.mfapi.in` | Only when you tap **Refresh fund NAVs** |

---

## Pages and features

### Navigation
A floating pill at the bottom shows the current page. Tap it to open a grid of pages: Overview, This month, Banks, Cards, Loans, Transactions, Investments, Gold & land, Events and Sheet. The pill hides while you scroll down and returns when you scroll up. Esc closes the menu.

### Overview
- Net worth banner (assets minus loans and card dues). Tap it for the full assets and liabilities breakdown.
- Tiles for this month's income, card bills, EMIs and saved amount. Each tile opens a detail page.
- "Needs your attention" list for bills, EMIs, matured FDs and event dues coming up in the next week.
- Credit cards, overall assets, investments reconciled, and a month-by-month year table.

### This month
- Add each income with its amount, optional date credited and the bank it went into.
- A summary card shows surplus, savings rate and a bar splitting income into expenses, invested and surplus. Income, Expenses, Invested and Surplus open detail pages.
- Enter card statement bills, investment amounts and other monthly figures.
- Month selector at the top works across the app.

### Detail pages (tap a figure)
Expenses, Income, Credit card bills, Loan EMIs, Invested, Savings and surplus, and Net worth each have a page with a table that adds up to the figure you tapped.

### Expenses
Every expense for the month in one table with date, description, category, who paid (bank, cash or card) and amount, with an account filter. A "By account" summary sits above it.

### Bank accounts
- Each account shows a short summary card. Tap it for the full view.
- Monthly reconciliation: opening balance, money in, money out, expected closing balance and the closing balance per your statement.
- A **day-by-day statement** with a running balance. Entries land on their real dates (EMI day, income date, event payment date and so on). Future-dated entries are greyed as "upcoming".
- **Check the balance on a date:** enter a date and the balance your bank shows. The app compares it with the expected balance for that day and, when they agree, can mark every entry up to that date as matched. If they do not agree, it hints at which entry may be dated wrongly.
- **⇄ Transfer** between your own accounts, or to a credit card to pay it.

### Credit cards
- Summary cards show outstanding, this month's statement, available credit and utilisation. Tap one for details.
- A card is reconciled like a bank: opening outstanding, plus the statement bill you enter, minus payments made from banks, gives the expected outstanding, which you compare with your card app.
- Spends charged to a card (events, gold, EMIs and so on) are listed for tracking only. They are not part of the card reconciliation.

### Loans
- Each loan has a summary card and a detail page with interest, principal, balance, rate changes and prepayments.
- Supports normal EMI loans, part-EMI (staged disbursement) loans and DEMI loans.
- Rate and EMI changes are entered for the month they happen and carry forward.
- Closed loans move to an **Archive** at the bottom of the page, with reports and a Reopen option.
- **Money I lent:** record money you lent to someone, with amount, date, bank or cash, and an optional return date. Record repayments (with an optional interest part). What you are still owed counts as an asset. Settled records move to a Settled list.

### Investments
- Tables for Fixed deposits, Mutual funds, Stocks and Other investments (RD, PPF, EPF, NPS, Gold, Other).
- Columns include invested, current value, SIP per month, start, maturity, rate, units, NAV and the bank account.
- **SIPs** are independent mandates, each with its own bank and amount. You can cancel or resume one without touching the others, and earlier months keep their original figures.
- **FDs:** a single "Close / renew" button handles maturity or early closing. You confirm or change the amount received, the date, the new term and the bank before anything is saved.
- **Mutual funds and stocks:** Sell part or all, choose the bank that receives the money, and see the gain or loss before confirming.
- **Bonds & securities** have their own section with a summary card per bond and a detail page. It covers G-Secs, T-Bills, SDLs, corporate bonds and NCDs, tax-free bonds, Sovereign Gold Bonds, RBI floating rate bonds and other securities.
  - **What is recorded:** issuer, ISIN, rating, units, face value, price paid, accrued interest paid, purchase, issue and maturity dates, coupon rate, tax status and TDS, the bank interest is credited to, the bank the purchase was paid from, and demat or broker.
  - **Interest payout frequency:** monthly, quarterly, half-yearly, yearly, or at maturity (cumulative or zero-coupon). Payout dates are worked out backwards from maturity, or forwards from a first payout date you enter.
  - **Tracking:** a payout schedule with Received, Due and Upcoming status, accrued interest, current yield, yield to maturity, and a month-by-month table with interest due, interest received, accrued interest, price per unit and value.
  - **Money flows:** purchases, interest (net of TDS, counted as income), partial sales and maturity redemptions post to the bank ledger. Bond value counts in your portfolio and net worth.
  - **Alerts:** interest due within 7 days and maturities within 30 days appear on the Overview.
  - **Finished bonds:** matured or sold bonds move to a "Matured / sold" list at the bottom.
- A "Money received from investments" log lists every maturity and sale.
- Closed investments move to an Archive at the bottom.
- PPF accounts have their own deposit and interest tracking.

### Gold, silver and property
Holdings are valued from today's metal rates you enter. Property purchases and values are tracked alongside.

### Events
Plan weddings, trips or any event with a maximum spend. Each expense can have several payments, each with its own date, bank (or card) and amount. All columns are editable in place. Closed events move to an Archive.

### Transactions (the ledger)
- One row per money movement, for the selected month. Filter by account, direction, source (automatic or manual) and matched status.
- Add manual entries: expense, income, transfer or credit card payment. Edit, void and restore them.
- Tick **Matched** on any row once you have checked it against your bank statement.
- Each row has a History button that shows its changes over time.
- Export the whole ledger as CSV.

### Google Sheet page
Manage Sheet sync, set the user ID used for audit attribution, refresh from the Sheet, and review recent changes with their user ID and timestamp.

---

## How the numbers fit together

The month figures follow these rules:

- **Income** is the sum of income entries for the month, plus manual income and loan interest received from the ledger.
- **Expenses** are the sum of card statement bills, loan EMIs and prepayments, event payments, gold and property purchases, and expenses found at bank reconciliation. Manual expense entries are added too.
- **Items charged to a credit card** are not counted again, because the card statement you enter already includes them. They remain visible for tracking.
- **Saved** is income minus expenses. **Surplus** is income minus expenses minus invested.
- **Invested** is the sum of each active investment's SIP or contribution for that month.
- **Transfers, loan lending and repayments, and investment sales or maturities** move money between places. They affect balances but are never counted as expenses, and only interest received counts as income.
- **Net worth** is bank balances, investments, gold, silver, property and money lent, minus loan balances and card dues.

---

## Reconciliation

Everything that moves money is posted to a stored **ledger**. Bank and card balances are calculated from that ledger, so one entry can only be counted once.

- **Automatic entries** are created from what you record elsewhere: income, card bill payments, event payments, loan EMIs, SIPs, investment sales, gold, property, and money lent. They are posted on their real date. Change them where you recorded them and the change appears in the entry's history.
- **Manual entries** are added on the Transactions page and can be edited or voided there.
- **History:** every posting, change, void, restore and match is logged.
- **Matching:** each entry can be ticked as matched to a bank statement. Ticking by date uses the "check the balance on a date" feature.
- **Edge cases handled:** cash entries are not flagged as missing a bank account. Transfers show on both accounts. Card payments lower the card's outstanding.

---

## Where data is stored

All data is one JSON document (the variable `S` in the code).

| Section | Contents |
|---|---|
| `m` | Per-month entries: income, investment amounts and other monthly inputs |
| `banks`, `bk` | Bank accounts, and monthly reconciliation inputs per bank and per card |
| `cards`, `bills` | Credit cards, and statement bills by month and card |
| `loans`, `ll` | Loan records, and monthly rate, EMI, prepayment and statement-balance entries |
| `lent` | Money lent, with repayments |
| `inv` | Investments, including SIP mandates, sale and maturity credits |
| `bonds` | Bonds and securities, with interest received, sales and monthly prices |
| `gold`, `prop`, `gr`, `sr` | Gold and silver, property, and the metal rates |
| `events` | Events, their expenses and payments |
| `ledger`, `ledgerLog` | The transaction ledger and its history |
| `history` | Monthly snapshots used by trend charts |
| `auditLog` | User IDs, timestamps, actions and changed paths |

**On your device:** the document is saved in the browser's local storage under the key `mt` after every change.

**In Google Sheets:** after you enter the Sheet key, the same document is synced to your Sheet, along with readable summary tabs (see below).

Calculated values are not stored. Loan balances, interest and principal splits, FD values, bank and card balances and all totals are recomputed each time.

---

## Google Sheet sync

Sync needs a Google Apps Script web app that you own. The script is not part of this repository. The app expects it to behave like this:

- **Read:** `GET <SYNC_URL>?token=<secret key>` returns JSON `{ ok: true, data: "<the saved document as a string>" }`, or `{ ok: false, error: "..." }`.
- **Write:** `POST <SYNC_URL>` with a plain-text body containing JSON `{ token, data, sheets }`. `data` is the full document as a string. `sheets` is an object whose keys are tab names and whose values are 2D arrays of rows. The script should reject a wrong token and write each tab.

The app writes these summary tabs on every sync: `Monthly`, `Investments`, `Loans`, `Banks`, `Gold_Silver_Property`, `Events`, `Card_bills`, `Ledger`, `Bonds`, `Bond_Interest`, `Lent` and `Ledger_Log`. They are for viewing and analysis. The app restores from the saved document, not from these tabs.

**Merging:** each save carries a version number. If the Sheet has newer data from another device, the two are merged before saving, so changes on two devices are combined rather than overwritten.

**Offline:** if a sync fails, the data stays on the device and the app retries on the next save.

To use your own Sheet, deploy your own Apps Script and set the `SYNC_URL` constant in `js/sync.js` (search for `SYNC_URL`).

---

## Security and privacy

- Your secret key is held only in the browser tab (session storage), never in local storage and never in the file.
- The user ID is supplied by the user and is for audit attribution only; it is not verified by the Sheet backend. The Google Sheet key continues to authorize sync.
- Legacy app account PIN hashes are removed from the active document and are cleared from the Sheet on the next successful sync. Historical audit entries are retained.
- Google Sheet sync locks automatically after 5 minutes without activity, with a warning 30 seconds before.
- **Lock sync** removes the key immediately. Changes then stay on the device until you enter the key again.
- Data on the device is stored unencrypted in the browser's local storage. Anyone with access to your browser profile can read it. Use a device passcode and avoid shared browsers.
- Anyone who has the Apps Script address and your secret key can read your Sheet data, so choose a strong key and do not share the address.
- Clearing browser data removes the on-device copy. If you have never connected Sheet sync, use **Export backup** first.

---

## Reports and exports

- **PDF reports** for each event, loan, investment and archived record, built as a printable page. Use your browser's Print dialog and choose Save as PDF.
- **Download all archived** items for a page as a single report.
- **Export backup / Import backup** (menu sheet): downloads or restores the full data as a JSON file.
- **Transactions → Export CSV** exports the whole ledger.
- **The Google Sheet tabs** above are a running export.

Allow pop-ups for the app so the report window can open.

---

## Code layout

`index.html` is the main entry point and contains the **This month** page. Each other top-level page has its own complete HTML file under `pages/`: `overview.html`, `credit-cards.html`, `investments.html`, `loans.html`, `gold-property.html`, `bank-accounts.html`, `events.html`, `google-sheet.html`, `expenses.html`, `transactions.html` and `details.html`.

Each HTML file owns its page template and loads the shared assets:

1. `styles.css` — design tokens, component and page styles, dark mode and reduced-motion rules.
2. `js/core.js` — shared state, formatting, calculations and common helpers.
3. `js/sync.js` — Sheet-key sync, user-ID audit logging, merging, backup and import.
4. `js/app.js` — shared ledger operations, forms, reports, navigation and boot.

The page template is declared before the shared classic scripts so existing inline UI handlers and shared globals continue to work. Navigation opens the corresponding HTML file and keeps the current month, test mode and audit user ID for the current browser tab.

Conventions: amounts are plain numbers in rupees; months are `YYYY-MM`; dates are `YYYY-MM-DD`; entries use short string ids.

---

## Rules and formulas

- **Loan interest:** monthly interest is the opening balance multiplied by the annual rate and divided by 1200. The rest of the EMI reduces principal. With a fixed EMI, a rate change shortens or lengthens the loan. Without a fixed EMI, the EMI is recalculated from the balance, rate and remaining months.
- **FD value:** the maturity value compounds quarterly at the FD's rate between its start and maturity dates. "Value today" accrues to the current date. Which one counts is your choice in the Investments toolbar.
- **Credit card outstanding:** opening outstanding plus the statement bill plus other charges, minus payments made to the card.
- **Bank closing balance:** opening balance plus money in, minus money out, using entries dated within the month.
- **Bond interest and yield:** each payout is the face value times the coupon rate times the payout period, for example half a year. Accrued interest is the part earned since the last payout, by actual days. Yield to maturity is the rate that makes the remaining payouts and the face value worth what the bond costs today.
- **Investment sale:** the cost of what you sold is the proportion of units sold applied to the invested amount. Gain or loss is proceeds minus that cost.

---

## Limitations

- The app restores from the saved document in the Sheet. It cannot read the ledger back from the `Ledger` tab on its own.
- Automatic ledger entries are edited where you recorded them (for example the event payment or the card bill), not on the Transactions page.
- Editing a loan's base terms (opening balance, rate, EMI) recalculates all its months. For a bank rate change, use the monthly rate entry instead.
- Monthly snapshots used by trend charts only record the state from when you saved.
- App user authentication is client-side convenience only; it does not provide server-side permissions or tamper-proof attribution.

---

## Troubleshooting

| Symptom | What to check |
|---|---|
| Sync says "Locked" or "Not connected" | Tap Save or open the Sheet page and enter your user ID and Google Sheet key. |
| "Sync failed" | Check your connection and that your Apps Script is deployed and accepts the key. Data is safe on the device and retries. |
| Report window does not open | Allow pop-ups for the page. |
| A balance looks wrong on first view | Pick the month, then check the day-by-day statement for entries dated on the wrong day. |
| A bank shows "payments with no account selected" | Open the payment and choose a bank, or mark it as cash. |
| Data missing after clearing the browser | Restore from **Import backup**, or enter your user ID and Sheet key, then refresh from the Sheet. |
