# Flow Health Check

<img src="screenshots/flow-health-check/flow-health-check.png" alt="Flow Health Check - see run health, failures, and recent statuses across your cloud flows" />

---

Flow Health Check gives you a live run dashboard for every Power Automate cloud flow in your environment - total runs, success vs failure, last run status, and when issues last occurred. All in one grid, no need to open each flow individually.

Runs in the active session of the logged in user.

---

## What It Shows

| Column | Description |
|--------|-------------|
| Flow Name | Display name of the flow, links to Power Automate. Contains an icon to open the flow in Flow Visualizer. |
| Total Runs | Total run records found for this flow |
| Succeeded | Number of successful runs |
| Failed | Number of failed runs |
| Last Run Status | Status of the most recent run |
| Last Run Start | When the most recent run started |
| Last Run End | When the most recent run ended |
| Last Failed Time | When the most recent failed run started |
| Last Failed Owner | Owner of the most recent failed run |
| Last Error | Error message from the most recent failed run (truncated to 200 characters) |

Results are sorted by most recent failure first.

---

## Tips & Notes

- **Enable flow run history** - if no results appear, go to **Settings > Features** and turn on **Cloud flow run history in Dataverse**.
- **2,000 run cap** - the tool fetches the most recent 2,000 run records by start time descending across all flows combined. High-frequency flows will take up more of that sample.
- **Last Error** - open the flow run in Power Automate for the full error message beyond the 200-character truncation.
- **Last Failed Owner** - the owner of the failed run record, not the flow owner.
- **Disabled flows** - flows with no run records at all will not appear.
