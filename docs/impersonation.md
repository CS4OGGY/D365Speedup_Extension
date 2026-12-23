# Impersonate User

![Impersonate User showing user search and the Start impersonation button](screenshots/impersonation/user-picker.png)

*Example shown with sample data.*

Find **Impersonate User** under **Security & Access**. It applies the selected user's Dataverse identity to Web API requests from the current Dynamics 365 tab, including requests from native grids, forms, and SpeedUp tools.

## Start and stop impersonation

1. Open SpeedUp from the Chrome toolbar on the Dynamics tab. Choose a user from the autocomplete results and click **Start impersonation**. SpeedUp remembers your selection for each environment.
2. SpeedUp refreshes the Dynamics tab after confirming the switch. The tool shows the current identity on the same screen, and the button switches to **Stop impersonation**. Hover over the SpeedUp icon to see the acting user's full name.
3. Click **Stop impersonation** from the SpeedUp home screen or the Impersonate User tool to restore your signed-in identity and refresh the tab. Moving the tab to another site, closing it, or ending the browser session also ends impersonation.

## Continue in another tab

Open SpeedUp from the toolbar in the new or duplicated Dynamics tab. If another tab in the same environment is impersonating a single verified user, SpeedUp shows **Continue as [user]** on its home screen. Click it to verify that identity in the new tab and refresh it. Each tab has its own session and Stop button.

## Permissions and scope

Your account needs the directly assigned Dataverse **Act on Behalf of Another User** privilege. SpeedUp uses a Chrome session rule for the current tab and environment's Web API. It first tries the `CallerObjectId` header with the selected user's Microsoft Entra object ID. If Dataverse responds successfully but the identity checks fail, SpeedUp also tries the supported `MSCRMCallerID` header with that user's Dataverse ID. [Microsoft Learn: Impersonate another user](https://learn.microsoft.com/en-us/powerapps/developer/data-platform/impersonate-another-user) · [Chrome: declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest)

SpeedUp checks the effective identity with `WhoAmI` and falls back to a read-only FetchXML query filtered to the calling user's ID. The badge only appears once a request through the tab rule confirms the selected identity. [Microsoft Learn: Filter rows using FetchXML](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/fetchxml/filter-rows)

Saves made through the Dataverse Web API in the active tab also use the selected identity. Your Microsoft sign-in stays the same, so the Dynamics account menu can still show your own name. The SpeedUp badge identifies the active Dataverse identity.
