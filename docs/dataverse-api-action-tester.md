# Dataverse API/Action Tester

![Dataverse API Action Tester showing the response to WhoAmI](screenshots/dataverse-api-action-tester/function-response.png)

*Example shown with sample data.*

Open **Metadata & Dev ? Dataverse API/Action Tester** from your Dynamics 365 app. Search the catalog for a system operation, custom API, or process action, then select it to see the available inputs.

For an operation bound to a table or record, select the table and enter the record ID if requested. Fill in the required parameters and review the generated request path and body. Choose **Run function** or **Run action** to send the request to the connected environment. The response shows the status and body, with an option to copy the body.

Actions can change Dataverse data. Use a test environment to verify the request before running an action against live data.
