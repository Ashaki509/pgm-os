# PgM OS

**An open-source program management operating system for Claude.**

PgM OS gives program managers, technical program managers (TPMs) and PMO leads a set of skills, workflows and specialist sub-agents for the work of getting many teams to deliver together: scope, dependencies, risks, cadence, governance and benefits. It keeps a memory of each program in plain files you own, and connects to Jira, Confluence, Slack, Google Workspace and Microsoft 365.

> **Status: Phase 0 (foundations), pre-alpha.** The install, memory and onboarding pieces are in place. The first six workflow commands arrive in the alpha (0.1.0). See [the roadmap](#roadmap).

---

## Install

### Claude Code

```
/plugin install pgm-os --marketplace Ashaki509/pgm-os
```

On older versions of Claude Code, add the marketplace first, then install:

```
/plugin marketplace add Ashaki509/pgm-os
/plugin install pgm-os@pgm-os
```

### Claude desktop app (Cowork)

Open **Customize > Plugins**, add the marketplace `Ashaki509/pgm-os`, and install **PgM OS**. Skills, sub-agents and hooks run in Cowork and Claude Code. In plain chat, the skills work but hooks and sub-agents do not.

### First run

```
/pgm-os:onboarding
```

Onboarding asks about ten questions about you, your tools and your first program, then creates your workspace. It takes about ten minutes. You can also just say *"set up PgM OS"*.

### Where to keep your workspace

Your workspace is PgM OS's memory, so keep it somewhere that lasts:

| Where you use Claude | Keep the workspace in |
| --- | --- |
| Claude desktop app (Cowork or a local Code session) | A folder on your computer, such as `Documents\pgm-workspace`. Recommended. |
| Claude Code in your terminal | A folder on your computer, such as `~/pgm-workspace` |
| Cloud sessions at claude.ai/code | A **private** GitHub repo selected for the session. Changes last only once committed and pushed; PgM OS offers to do that. |

A cloud session's machine is temporary, so a folder like `/home/user/pgm-workspace` there is lost when the session ends. Onboarding warns you if it detects this.

---

## How it works

### Your program workspace

Everything PgM OS learns lives in a folder you choose, as plain Markdown files you can read, edit and keep in your own private git repo:

```text
<your workspace>/
├── profile.md                  # you: role, tools, working style, who you report to
└── programs/
    └── <program>/
        ├── program.md          # charter, delivery approach, phase, dates, tool links
        ├── raid.md             # risks, assumptions, issues, dependencies
        ├── decisions.md        # decision log
        ├── milestones.md
        ├── stakeholders.md
        ├── actions.md
        ├── benefits.md
        └── history/            # dated status reports and health scores
```

`raid.md` is the master copy of your RAID log. From the beta, `/pgm-os:raid-review` can publish a read-only copy to Confluence or a Google Sheet for your team.

### Plan-driven, agile or hybrid

Each program is set as plan-driven, agile or hybrid. Skills then use the matching terms and templates: phases and stage gates for plan-driven programs, increments and PI planning for agile ones.

### Session start checks

At the start of each session, PgM OS checks your workspace and tells Claude about:

- a profile not updated in 7 days
- RAID items not reviewed in 14 days
- milestones due in the next 7 days
- actions past their due date

### Draft before send

PgM OS never posts, sends or publishes on its own. Anything that would go to Slack, Jira, Confluence, email or Teams is shown to you first and goes out only after you say yes.

---

## Connectors

| Tool | How PgM OS connects | Notes |
| --- | --- | --- |
| Jira and Confluence | Atlassian Rovo MCP server, bundled | Sign in with `/mcp` the first time |
| Slack | Slack MCP server, bundled | Your Slack admin must approve the MCP integration |
| Google Workspace | Built-in Google connectors in the Claude apps; Google's preview MCP servers in Claude Code | Claude Code setup: [docs/google-workspace.md](docs/google-workspace.md) |
| Microsoft 365 | Claude's Microsoft 365 connector, read-only in 1.0 | Work accounts only; an admin must grant consent |

Every command also works with no tools connected: it asks you for what it needs instead. Details: [docs/connectors.md](docs/connectors.md).

---

## Roadmap

| Release | What ships |
| --- | --- |
| Phase 0 (now) | Install files, program memory, onboarding, connector check, session-start checks, templates, example program, CI |
| Alpha 0.1.0 | `onboarding`, `new-program`, `brief-me`, `status-report`, `raid-review`, `meeting`; about 25 skills; 3 sub-agents; tools read-only |
| Beta 0.5.0 | Adds `log-decision`, `map-dependencies`, `plan-program`, `escalate`, `steering-prep`, `health-check`; about 50 skills; writes after your yes |
| 1.0.0 | Adds `change-request`, `readiness`, `benefits-review`, `retro`, `portfolio-rollup`; 66 skills; 8 sub-agents |

All commands run as `/pgm-os:<name>`.

---

## Example program

[`examples/workspace`](examples/workspace) holds a fictional CRM migration program at a made-up company, Larkfield Supply Co., with a RAID log, decisions, milestones, actions and sample Jira and Slack data. Demos and tests use it. Point PgM OS at it to try things without touching real data.

---

## Privacy

PgM OS has no servers and collects nothing. Your program files stay in the folder you choose. Connected tools are reached through their own official servers, with your own sign-in and permissions. See [PRIVACY.md](PRIVACY.md).

## Contributing

Issues are welcome now. Pull requests open with the beta (0.5.0). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Inspired by [PM Copilot](https://github.com/Productfculty-aipm/PM-Copilot-by-Product-Faculty) by Product Faculty, which does this job for product managers. PgM OS is written from scratch for program management and contains no code or text from it.

## License

[MIT](LICENSE). The MIT license covers the code and text. Please give forks a name of their own so people can tell them apart from PgM OS.
