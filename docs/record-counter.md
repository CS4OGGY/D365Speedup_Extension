# Record Counter

<img src="screenshots/record-counter/record-counter.png" alt="Record Counter - record counts for all tables in a solution" />

---

Record Counter counts the number of records in every table in a solution and sorts results largest to smallest. Fast data volume overview without running individual queries.

---

## Inputs

| Input | Description |
|-------|-------------|
| Solution Name | Unique name or display name of the solution (e.g. `ContosoCRM`) |

---

## Output Grid

| Column | Description |
|--------|-------------|
| Table | Table display name |
| Logical Name | Table logical name |
| Record Count | Number of records, or `50,000+` if the aggregate cap is hit |

Tables that failed to count (e.g. due to permissions) show an error in the count column.

---

## Tips & Notes

- **Unique name or display name** - unique name is tried first, then display name if not found.
- **50,000+ cap** - FetchXML aggregate counts are capped at 50,000 by the Dataverse API. Tables showing `50,000+` have at least that many records but the exact count is not available through this method.
- **Permissions** - tables you do not have Read access to will show an error rather than a count.
- **Counts are fetched in batches of 6** - large solutions may take a few seconds.
