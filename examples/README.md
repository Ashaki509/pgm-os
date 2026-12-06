# Example program: Larkfield CRM migration

Everything here is fictional. Larkfield Supply Co. is a made-up building-supplies distributor moving its sales team from an old in-house contact database, ContactBase, to a cloud CRM. Any resemblance to real companies or people is accidental.

Use it to:

- try PgM OS without touching real data: point your workspace setting at `examples/workspace`, or copy that folder somewhere and point at the copy
- run the demos and eval cases, which all use this program
- see what good program files look like

## What is in it

| Path | What it holds |
| --- | --- |
| `workspace/profile.md` | The program manager's profile: Jordan Ellis, Senior Program Manager |
| `workspace/programs/crm-migration/` | The program files: charter summary, RAID log, decisions, milestones, stakeholders, actions, benefits |
| `workspace/programs/crm-migration/history/` | One past weekly status report |
| `sample-data/jira-issues.json` | 12 Jira issues with links between them, for dependency and status work |
| `sample-data/slack-messages.json` | 10 messages from the program's Slack channel, with a new risk, an informal decision and a blocker hidden in them |

## Dates

The example is set in early December 2026. Run the session check with `--today 2026-12-07` to see the flags it was built to show:

```bash
node scripts/session-brief.js --workspace examples/workspace --today 2026-12-07
```
