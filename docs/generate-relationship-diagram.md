# Generate Relationship Diagram

<img src="screenshots/generate-relationship-diagram/generate-relationship-diagram.png" alt="Generate Relationship Diagram - Mermaid ER diagram of table relationships in a solution" />

---

Generate Relationship Diagram produces a Mermaid ER diagram showing how tables in a solution relate to each other. The diagram is copied to your clipboard instantly so you can paste it into any Mermaid-compatible renderer - Markdown files, Confluence, Mermaid Live, or a wiki.

---

## Inputs

| Input | Description |
|-------|-------------|
| Solution Name | Unique name of the solution (e.g. `ContosoCRM`) |
| Table Logical Name (optional) | Restrict the diagram to relationships involving a specific table |

---

## What It Produces

A Mermaid `erDiagram` block listing all N:1 and N:N relationships between tables in the solution. Each relationship line shows the relationship schema name and cardinality.

Paste the output into any Mermaid renderer to get a visual ER diagram. Examples:
- [Mermaid Live Editor](https://mermaid.live)
- GitHub or GitLab Markdown (fenced code block with `mermaid`)
- Confluence with the Mermaid macro
- VS Code with a Mermaid preview extension

---

## Tips & Notes

- **Unique name only** - the solution is resolved by its unique name, not its display name.
- **Optional table filter** - if you enter a table logical name, only relationships where that table is involved are included. Useful for focused diagrams on a single entity.
- **Clipboard output** - there is no on-screen preview. The diagram is copied directly to your clipboard ready to paste.
