# Form Dev Mode

<!-- Screenshot placeholder: add an updated tool screenshot here. -->

Open a Dynamics 365 record form and click **Metadata & Dev → Form Dev Mode**. SpeedUp shows hidden tabs, sections, and readable fields. On create or edit forms, it unlocks client-side controls for fields where Dynamics reports edit privileges and clears client-side required markers. Click **Turn Off Form Dev Mode** to restore the previous form settings. Loading a record again also resets the toggle. [Microsoft’s control API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/controls/setdisabled) · [Microsoft’s field privilege API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/attributes/getuserprivilege)

Dynamics continues to apply security roles, field security, and server-side validation when you work with the record. [Microsoft’s form visibility API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/controls/setvisible) · [Microsoft’s form requirement API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/attributes/setrequiredlevel)
