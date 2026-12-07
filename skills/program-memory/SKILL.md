---
description: Finds the PgM OS program workspace and loads or saves program files (profile, program, RAID log, decisions, milestones, stakeholders, actions, benefits). Use whenever the user asks about one of their programs, its risks, issues, assumptions, dependencies, decisions, milestones, actions or stakeholders, or shares an update that should be remembered. Other PgM OS skills call it first.
user-invocable: false
---

# Program memory

PgM OS remembers each program in plain Markdown files in a folder the user owns. This skill finds that folder, loads what the task needs, and saves changes only after the user agrees.

## 1. Find the workspace

Try these in order and use the first folder that exists:

1. **The plugin setting:** `${user_config.workspace_dir}`. Use it if it shows a folder path. Skip it if it is empty or still reads as a `${...}` placeholder.
2. **The pointer file** that onboarding saves: `${CLAUDE_PLUGIN_DATA}/workspace-path.txt`.
3. **The current project folder itself**, when it holds `profile.md` or a `programs/` folder (for example, a private repository used as the workspace).
4. **A `pgm-workspace` folder** in the current project folder, then in the user's home folder.
5. **In Cowork or the desktop app:** a folder the user has connected that holds `profile.md` or a `programs/` folder.

If none exists, say PgM OS is not set up yet and offer `/pgm-os:onboarding`. Do not create files without asking.

**Check that the workspace lasts.** In a Claude Code cloud session (`CLAUDE_CODE_REMOTE` is `true`), the machine is temporary. A workspace inside the session's git repository lasts only once changes are committed and pushed. A workspace anywhere else is lost when the session ends: tell the user once, and offer to move it to a private GitHub repository or to a folder on their own computer through the Claude desktop app. The session-start note says which case applies.

If you cannot read files at all here (for example in plain chat), say so in one line, and ask the user to paste the file you need or to work in Claude Code or Cowork.

## 2. Know the layout

```text
<workspace>/
├── profile.md                 # the user: role, tools, working style, who they report to
└── programs/<program-slug>/
    ├── program.md             # front matter: status, delivery_approach, dates, tool links
    ├── raid.md                # risks (R-), assumptions (A-), issues (I-), dependencies (D-)
    ├── decisions.md           # DEC-
    ├── milestones.md          # M-
    ├── stakeholders.md
    ├── actions.md             # ACT-
    ├── benefits.md            # B-
    └── history/               # dated reports, named YYYY-MM-DD-<type>.md
```

Each register is one Markdown table. Column meanings and allowed values are written at the top of each file. Blank templates are in `${CLAUDE_PLUGIN_ROOT}/templates/program/`.

## 3. Pick the program

- One active program (`status: active` in `program.md`): use it.
- Several: use the one the user named. If unclear, list the active programs by name and ask which one.
- Read `delivery_approach` (plan-driven, agile or hybrid). Use phases, stage gates and baselines for plan-driven work; increments, objectives and release points for agile work. For hybrid programs, check each workstream's approach in `program.md`.

## 4. Load only what the task needs

Always read `program.md`. Then read only the registers the task touches. Read `history/` only for trends or comparisons with an earlier report. Treat the files as the record: never invent rows, owners or dates that are not there.

## 5. Session checks

A session-start hook usually adds a "PgM OS session check" note to the context. If that note is missing and you can run commands, run:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/session-brief.js" --workspace "<workspace path>"
```

If you cannot run it, check by hand:

- `profile.md` `last_updated` more than 7 days ago: ask what has changed.
- Open RAID items with **Last reviewed** more than 14 days ago: suggest a review.
- Milestones not done and due in the next 7 days, or past due: mention them.
- Open actions past their due date: list them with owners.

Mention these once, briefly, when the user starts working on a program. Do not raise them in unrelated tasks.

## 6. Save changes

1. **Show before writing.** List the rows you will add or change, in table form, and ask for a yes.
2. **Never delete rows.** Close RAID items (`Status: Closed`), mark actions `Done` or `Dropped`, and replace a decision with a new row that names the old one.
3. **Keep the tables intact.** Same columns, same order, one row per item, ISO dates (YYYY-MM-DD).
4. **New IDs** take the next number for that prefix, for example R-006 after R-005.
5. **Stamp the date.** Update **Last reviewed** on RAID rows you reviewed, and `last_updated` in the front matter of files you changed.
6. **Reports go to history.** Save finished status reports and health checks as `history/YYYY-MM-DD-<type>.md`.
7. **Nothing leaves the workspace** from this skill. Posting to Slack, Jira, Confluence, email or Teams is a separate, drafted step that needs its own yes.
8. **No secrets.** Never store passwords, tokens or personal data that the program does not need.
9. **Workspace in a git repository:** when the workspace is inside a git repository and you changed program files, offer at the end of the task to commit and push them, with a short message such as `Update CRM migration RAID log`. In a cloud session this is the only way the changes survive. Commit and push only after a yes, and never to a public repository.

## 7. Loose updates

When the user shares a loose update ("vendor slipped again, and Priya wants the pilot moved"), pull out the risks, decisions, dates and actions it contains, show them as proposed rows, and ask which to save.
