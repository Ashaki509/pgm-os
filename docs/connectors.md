# Connecting your tools

PgM OS reads from your tools to save you time, and writes to them only after you approve a draft. Every command also works with no tools connected: it asks you for what it needs instead.

Run `/pgm-os:connector-check` at any time to see what Claude can reach.

| Tool | What PgM OS reads | What PgM OS writes, after your yes | Available from |
| --- | --- | --- | --- |
| Jira | Issues, epics, sprints, issue links, status changes | Issues for actions and risks, comments | Alpha reads, beta writes |
| Confluence | Charters, past decisions, meeting notes | Status reports, decision log, published RAID copy | Alpha reads, beta writes |
| Slack | Program channels, threads, mentions | Status posts, escalation drafts, reminders | Alpha reads, beta writes |
| Google Workspace | Calendar, Gmail, Drive, Docs, Sheets | Email drafts (never sent on their own), Docs, Sheets, Slides | Alpha reads, beta writes |
| Microsoft 365 | Outlook mail and calendar, Teams chats, SharePoint and OneDrive | Nothing in 1.0; Teams posts and Outlook sends in 1.1 | 1.0 reads |

## Jira and Confluence

PgM OS bundles Atlassian's official remote MCP server (`https://mcp.atlassian.com/v2/mcp`), one server for both products.

- **Claude Code:** after installing PgM OS, run `/mcp`, pick `plugin:pgm-os:atlassian` and sign in with your Atlassian account.
- **Claude desktop app:** add the Atlassian connector from **Customize > Connectors**, or accept the prompt when PgM OS offers it.

The server works with your own Jira and Confluence permissions. Atlassian limits calls per hour by plan, so PgM OS batches its searches.

## Slack

PgM OS bundles Slack's official remote MCP server (`https://mcp.slack.com/mcp`).

- **Before you start:** a Slack workspace admin must approve the MCP integration for your workspace.
- **Claude Code:** run `/mcp`, pick `plugin:pgm-os:slack` and sign in.
- **Claude desktop app:** add the Slack connector from **Customize > Connectors**.

## Google Workspace

- **Claude desktop app and claude.ai:** turn on the built-in Google connectors (Gmail, Google Calendar, Google Drive) from **Customize > Connectors**. Nothing else is needed.
- **Claude Code:** Google's own MCP servers are a developer preview and need a Google Cloud project. Follow [google-workspace.md](google-workspace.md).

## Microsoft 365

PgM OS uses Claude's Microsoft 365 connector, read-only in version 1.0.

- It works with work or school accounts only, not personal Outlook.com accounts.
- A Microsoft Entra admin in your organization must grant consent before anyone can connect.
- In the Claude desktop app, add it from **Customize > Connectors**.
- Support in Claude Code is confirmed during the alpha install test.

## Tell PgM OS where each program lives

`/pgm-os:onboarding`, and later `/pgm-os:new-program`, save each program's tool links in its `program.md`:

```yaml
jira_projects: [CRM]
jira_epic: CRM-100
confluence_space: CRMMIG
slack_channel: "#crm-migration"
drive_folder: "https://drive.google.com/drive/folders/..."
calendar_keyword: "CRM migration"
```

Commands use these to search only what belongs to the program.
