# Privacy

PgM OS is a set of instructions, templates and small scripts that run inside Claude. It has no servers of its own.

## What PgM OS stores

- **Your program files.** Your profile and program files are plain Markdown files in a folder you choose. They never leave that folder unless you move them, or unless you approve a command that publishes a copy to one of your tools.
- **A pointer to that folder.** Onboarding may save the folder's path in Claude Code's plugin data folder (`~/.claude/plugins/data/`) so the session-start check can find it.

## What PgM OS does not do

- It does not collect usage data, analytics or telemetry.
- It does not send your files anywhere on its own.
- It does not store passwords, tokens or API keys. Sign-ins to Jira, Confluence, Slack, Google and Microsoft are handled by Claude and by each tool's official server.

## Connected tools

When you connect a tool, Claude reads and writes it through that tool's official MCP server or Claude's own connector, using your sign-in and your permissions. Each provider's own privacy policy applies:

- Atlassian Rovo MCP Server
- Slack MCP server
- Google Workspace MCP servers or Claude's Google connectors
- Claude's Microsoft 365 connector

How Claude itself handles your data is covered by Anthropic's terms and privacy policy for your plan.

## Questions

Open an issue at https://github.com/Ashaki509/pgm-os/issues.
