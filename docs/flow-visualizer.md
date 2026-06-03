# Flow Visualizer

<img src="screenshots/flow-visualizer/flow-visualizer.png" alt="Flow Visualizer - interactive visual breakdown of a Power Automate flow" />

---

Flow Visualizer renders an interactive breakdown of any Power Automate cloud flow - its structure, action sequence, data dependencies, and potential risks - without opening Power Automate or navigating away from Dynamics 365.

It parses the raw flow JSON definition and presents it across three tabs: Overview, Data Map, and Analysis.

---

## How to Open It

The Flow Visualizer is opened from other tools, not directly:

- **Flow Health Check** - click the icon inside the Flow Name cell on any row
- **Inspect Processes and Handlers** - click the visualize icon next to any cloud flow
- **Power Automates** - click the visualize icon on any row

---

## What It Shows

**Overview tab** - the full execution structure from trigger to final action. Each action appears as a card. Conditions, loops, and switch branches are expandable to reveal nested steps.

**Data Map tab** - every Dataverse table and external connector the flow interacts with, so you can see what the flow touches at a glance.

**Analysis tab** - a plain-language summary of what the flow does, plus structural risk flags:

| Risk | What it means |
|------|---------------|
| Missing error handling | No try/catch or run-after config - failures may be silent |
| Recursive trigger risk | Flow modifies the same table that triggers it - could loop |
| Loop with API calls | API call inside a loop - may hit throttling on large data sets |
| Concurrent iterations | Apply-to-each running in parallel - possible race conditions |
| Missing pagination | List Records without pagination may miss records past the first page |

---

## Tips & Notes

- **Read-only** - the visualizer only reads the flow definition. It does not modify or trigger anything.
- **Risk flags are structural** - risk detection looks at the flow's shape, not runtime behaviour. A flag is a prompt to review, not a confirmed bug.
- **No trigger shown** - means the flow is manually triggered.
