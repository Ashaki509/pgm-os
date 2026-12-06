---
description: Checks which work tools PgM OS can reach in this session (Jira and Confluence, Slack, Google Workspace, Microsoft 365), what each is used for, and how to connect the missing ones. Use when the user runs /pgm-os:connector-check or asks "what tools are connected", "can you see my Jira", "is Slack hooked up", or when a PgM OS task needs a tool that may not be connected.
argument-hint: "[test]"
---

# Connector check

Tell the user, in one short table, which of their work tools Claude can reach right now and how to connect the rest. This skill only reads; it never posts, creates or changes anything in a tool.

## Step 1: Look at the tools in this session

Check the tool names available to you, including tools that are listed but not yet loaded. Match them to tool families by name:

| Family | Names usually contain |
| --- | --- |
| Jira and Confluence | `atlassian`, `jira`, `confluence` |
| Slack | `slack` |
| Google Workspace | `gmail`, `google_calendar`, `calendar`, `google_drive`, `drive`, `docs`, `sheets`, `slides` |
| Microsoft 365 | `microsoft`, `m365`, `outlook`, `sharepoint`, `onedrive`, `teams` |

A family counts as **connected** when at least one of its tools is available. A server that is listed but asks for sign-in counts as **needs sign-in**.

## Step 2: Test, only if asked

If `$ARGUMENTS` is `test`, or the user asks you to make sure, make one small read call per connected family, using the program's links in `program.md` when there is one:

- Jira: look up the program's Jira project or epic.
- Slack: find the program's channel.
- Google: list today's calendar events.
- Microsoft 365: list today's calendar events.

Report what worked. Never write anything as part of a test.

## Step 3: Report

Use this table, one row per family:

| Tool | Status | What PgM OS uses it for | To connect |
| --- | --- | --- | --- |
| Jira and Confluence | Connected / Needs sign-in / Not connected | Issues, epics, dependencies; charters, decisions and published reports | In Claude Code run `/mcp` and sign in to `plugin:pgm-os:atlassian`; in the desktop app add the Atlassian connector |
| Slack | | Program channel updates, blockers, decisions made in threads | `/mcp`, then `plugin:pgm-os:slack`; a Slack admin must approve the MCP integration |
| Google Workspace | | Calendar, Gmail, Drive and Docs for briefs and meetings | Desktop app: built-in Google connectors; Claude Code: see `docs/google-workspace.md` |
| Microsoft 365 | | Outlook, Teams, SharePoint (read-only in 1.0) | Claude's Microsoft 365 connector; work accounts only, admin consent needed |

Then add one line: every PgM OS command still works without a tool, by asking for what it needs.

Full setup steps are in `${CLAUDE_PLUGIN_ROOT}/docs/connectors.md`.

## Step 4: Offer to record it

If a workspace exists, offer to update the **Tools** table in `profile.md`. Write only after a yes.

## Never

- Never ask for passwords, API keys or tokens in the chat. Sign-ins happen in each tool's own sign-in page.
- Never change tool settings or sharing.
