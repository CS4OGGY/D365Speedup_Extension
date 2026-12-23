# Plug-in Registration

![Plug-in Registration showing a selected step, its configuration and solution membership](screenshots/plugin-registration/step-details.png)

Open **Metadata & Dev → Plug-in Registration** while viewing a Dynamics 365 model-driven app. SpeedUp opens the registrations in that tab’s Dataverse environment. Use the category tabs, search, and management filter to find a registration. Expand assemblies, types, and endpoints in the left-hand tree, then select a row to see its properties and actions. In a narrow sidebar, use the back button above the properties to return to the tree.

Expand **Trace logs** on a step or custom workflow activity to see up to 25 recent executions. Step traces match the registration step ID. Workflow activity traces match the class and span workflows using that class. Choose a time range, refresh, or expand an execution to read its trace output and exception details as permitted by Dataverse.

Drag the divider to resize the tree. Double-click it to restore the default width, or focus it and use the arrow keys. Type rows show **(Plug-in)** or **(Workflow activity)**, and disabled steps have a red **Disabled** label.

The tree starts with no selection. When you return to the same environment, SpeedUp restores your last selected registration.

Use **Display by** to browse the assembly hierarchy or group event steps by entity or message. SpeedUp remembers the view for this environment.

Select a custom workflow activity to see its **Dependencies** in Properties. The list shows workflows, process actions, and other processes with a direct dependency recorded in Dataverse. Select a process name to open it.

## Assemblies, steps, and images

1. Choose **Register → Assembly** and upload a compiled .NET DLL. SpeedUp inspects the DLL metadata locally and suggests detected plug-in classes.
2. Detected plug-in classes are registered automatically. For an assembly you already uploaded, use **Register DLL types** to register any missing classes from its stored DLL. Use **Register type** to enter a fully qualified .NET type name manually.
3. Select a plug-in type to see its full class name and choose **+ Add step**. Pick a message and table offered by Dataverse, then configure the stage, execution mode, rank, filtering columns, and user context.
4. Expand the type in the tree and select a step. Open **Edit step** to change its settings, including secure configuration. Type directly into **Message**, **Primary table**, or **Run in user context** to find and select an option. Select **Add image** in the properties pane when the message and stage support it.

**Update DLL** replaces the binary in place and registers newly detected plug-in classes. Existing steps keep their references when the class remains in the DLL. If a class is missing from the replacement DLL, review its steps and images in the preview and confirm the removals. Dataverse applies the removals and binary update in one transaction. NuGet plug-in packages use their own deployment flow. Secure step configuration belongs to the environment and solution exports omit it. [Microsoft plug-in registration guide](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/register-plug-in)

Choose an **Unmanaged solution** during registration to associate the component with it after saving. For existing registrations, the **Solutions** section lists memberships and lets you add the component to another unmanaged solution. Plug-in types travel with their assembly. When you include a step, SpeedUp also includes the handler assembly or endpoint if needed. [Microsoft plug-in solution guidance](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/register-plug-in#add-your-assembly-to-a-solution)

**Remove** removes the selected component from a named unmanaged solution. The registration stays in Dataverse. A workflow activity marked **Via assembly** is included through its assembly. Choose **View assembly** to open the corresponding membership. Removing the assembly affects all types included through it. On an assembly, choose **Check missing components** next to a solution to see the plug-in types, workflow activities, and event steps missing from that solution. The check shows each step as Enabled or Disabled and skips internal platform steps. For named unmanaged solutions, choose **Include** beside a missing step to add it and its required components. The step keeps its current status.

## Webhooks and Azure endpoints

- Choose **Register → Webhook**. Enter the destination and choose a webhook key, HTTP headers, or query-string authentication.
- Choose **Register → Service endpoint**. Select a Service Bus queue, topic, or Event Hub, then enter the namespace, entity path, message format, and a SAS policy with Send access.
- Select the destination and add event steps. Azure endpoint steps run asynchronously after the operation. An enabled webhook or Azure step sends Dataverse event data when its message runs. [Microsoft webhook guide](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/register-web-hook) · [Microsoft Azure SAS integration guide](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/walkthrough-configure-azure-sas-integration)

Changes take effect in the environment shown at the top of the tool and use the signed-in user's Dataverse privileges. SpeedUp sends credentials to Dataverse when you save. The editor leaves stored credentials in place when you leave replacement fields blank.
