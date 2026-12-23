# Ribbon Editor

![Ribbon Editor with the Form command bar, toolbox and button properties](screenshots/ribbon-editor/preview.png)

Open **Metadata & Dev → Ribbon Editor** in SpeedUp from a Dynamics 365 model-driven app. The editor shows classic table commands in three locations: **Main grid**, **Form**, and **Subgrid**.

1. Select an unmanaged solution and click **Open solution**. SpeedUp remembers your choice for that environment.
2. In Output, select the table and command bar location. Scroll sideways through the ribbon groups or search by label, command ID, or control ID. Use the arrow keys to move between buttons in the preview. Open **Command details** to see its actions and rules or copy its IDs.
   If the classic ribbon times out, choose **Refresh Dynamics tab**, wait for the page to reload, then click **Retry**.
   A **Cust** badge in the tile’s top corner identifies buttons added in the loaded classic ribbon customisations or the current draft.
3. Drag a **Button**, **Split button**, **Flyout**, **Menu section**, or **Group** from the **Toolbox** onto the ribbon preview. For a menu section, drop it onto a button with a static menu. You can also click a toolbox item to open its settings. For a regular button, set the label and sequence in the **Button** tab. In the **Command** tab, select an existing command or create one with JavaScript, URL, or legacy Outlook actions. Entering a new **Command ID** makes a copy for this button. Click **Save to draft** in the properties header, or **Cancel** to close the editor.
4. Drag a built-in or custom button before or after another button in the preview to move it. The preview stays open for reference while you edit. Save to draft or cancel before switching buttons. A newly placed button appears as **New Button** until you name it. **Delete button** removes a draft button immediately. For a published custom button, it queues the deletion for **Review changes**.
5. In **Command**, expand the command ID to see its settings and actions. Choose **Use a different command** to search for a replacement, or **Create a new command** to start with new actions. **Undo command change** restores your previous command and edits before saving. Use the arrows beside your actions and parameters to set their order.
6. In **Rules**, expand **Enable rules** or **Display rules**. Choose **New enable rule** or **New display rule** for each separate rule. Expand a rule to see its command, edit its conditions, or change its ID. Use **Attach existing rule** to reuse a rule. All rules of each type must pass. Use **Any of these groups (OrRule)** for alternatives within a single rule.
7. Switch tables to stage more changes in the same solution. **Review changes** lists every affected table. Select **Import and publish** to submit one ribbon package. SpeedUp tracks the import and publishes the affected tables automatically, even if you leave Ribbon Editor. Keep your signed-in Dynamics tab open. If you close it, reopen Ribbon Editor from the same environment and user to resume during this browser session. Publishing can also apply other unpublished changes for those tables. Reload the model-driven app to see the result.

If you leave the Ribbon Editor with an unfinished edit or unpublished drafts, you can stay and finish before discarding them.

The footer shows progress and the import’s start time. Open **More actions → Import details** to see the import ID and any Dataverse message.

For a **split button**, edit its main command from the selected button’s properties. For an editable **split button**, **flyout**, or **menu section**, use **Edit button** next to a menu item to edit that item’s command, JavaScript actions, and rules. A group’s caption opens **Group properties**, where you can edit each child button. Each child has its own command association.

Open **View JavaScript** from a command or rule to inspect its web resource. For an unmanaged, customizable web resource, choose **Edit JavaScript**, then **Save draft** to save an unpublished copy in Dataverse or **Save and publish** to make your changes live. Use **Publish draft** to publish a previously saved draft. These actions affect the selected web resource and are independent of publishing the ribbon.

New Button IDs contain the label without spaces and a GUID, such as `cuk.cuk_people.SubmitLogic.Button.<guid>`. New commands and rules also use the button label, such as `cuk.cuk_people.SubmitLogic.Command`. If a command or rule name is already in use, the suggestion gets a numeric suffix, such as `cuk.cuk_people.SubmitLogic2.Command`. Existing ribbon IDs are retained when editing.

Use **More actions → Ribbon XML** to edit the table’s `RibbonDiffXml` directly. It starts with the current draft and uses the same review, import, and publish workflow. Dataverse validates the XML on import.

You can use an unmanaged solution that also contains columns, forms, views, and other components. Add the table directly to that solution. SpeedUp reads the selected table’s ribbon from the solution export and builds a separate ZIP containing the table ribbon and its solution manifest. **Download original ZIP** still retrieves the full export. Existing JavaScript web resources can be referenced by name. Stop impersonation before opening this tool so changes use your signed-in Dynamics identity. Dataverse checks permissions for export, import, and publish.

Classic table ribbon changes can affect all apps that use that table. Use the Power Apps command designer for modern app-specific commands and Power Fx. [Microsoft ribbon workflow](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/export-prepare-edit-import-ribbon) · [Microsoft command designer overview](https://learn.microsoft.com/en-us/power-apps/maker/model-driven-apps/command-designer-overview)
