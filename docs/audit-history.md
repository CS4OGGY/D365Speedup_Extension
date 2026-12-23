# Audit History

![Audit History showing recorded field changes and previous values](screenshots/audit-history/record-changes.png)

*Example shown with sample data.*

Open a record in a Dynamics 365 model-driven app and choose **Data & Quality ? Audit History**. On **Input**, confirm the table and record ID. To focus on one column, search for it in **Field (optional)**. Select **Run** and open **Output** to see the recorded changes, including who made them and the previous and new values where Dataverse captured them.

Auditing must have been enabled when the changes occurred. An empty result can also mean the record has no retained audit entries or the selected field has no captured changes. Your Dataverse permissions determine which audit records you can read.
