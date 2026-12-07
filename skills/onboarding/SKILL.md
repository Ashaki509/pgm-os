---
description: Sets up PgM OS for a program manager. Picks the workspace folder, asks about ten questions about them, their tools and their first program, then creates their profile and the program's files. Use when the user runs /pgm-os:onboarding or says "set up PgM OS", "get started with PgM OS", "onboard me", or wants to use PgM OS and has no workspace yet. Not for adding a second program to a workspace that already exists.
argument-hint: "[first program name]"
---

# Onboarding

Set up PgM OS in about ten minutes: a workspace folder, the user's profile and their first program. Ask, confirm, then write. Never overwrite existing files without a yes.

## Step 1: Check for an existing workspace

Use the program-memory skill to look for a workspace.

- **Found:** say where it is and what it holds (the profile and the program names). Ask whether they want to update their profile, add a program, or leave it. Do not start over unless they ask.
- **Not found:** continue.

## Step 2: Choose a workspace folder that lasts

The workspace is the program's memory, so it must be somewhere that survives this session.

**First, check whether this machine is temporary.** If you can run commands, run `printenv CLAUDE_CODE_REMOTE`. The value `true` means a Claude Code cloud session (claude.ai/code): its machine is temporary, and a new session starts on a fresh one. Treat the machine as temporary too when the home folder is a Linux path such as `/home/user` but the user says they work on Windows or a Mac. If you cannot tell, ask where they are running Claude.

**On a temporary machine, do not suggest the home folder.** Say plainly that files saved there are lost when the session ends, then offer:

1. **A folder on their own computer (recommended):** stop here and run `/pgm-os:onboarding` again from the Claude desktop app, in a Cowork task or a local Code session with a folder connected, for example `Documents\pgm-workspace` on Windows or `~/Documents/pgm-workspace` on a Mac.
2. **A private GitHub repository:** if this session has a repository checked out, use its root folder as the workspace, but only after the user confirms the repository is **private**. Explain that changes last only after they are committed and pushed, and that you will offer to do that at the end of each session. If no repository is checked out, tell them to create a private repo (for example `pgm-workspace`), start a new cloud session with it selected, and run onboarding there.
3. **Try it here anyway:** only if they just want to look around. Repeat that nothing will be kept.

**On their own computer:**

- If the plugin setting `${user_config.workspace_dir}` shows a folder path, use it.
- Otherwise suggest a `pgm-workspace` folder in their home or Documents folder (in Claude Code) or inside the folder they connected (in Cowork), and let them name another.

Tell them in two sentences: the folder holds plain Markdown files only they control, and keeping it in a private git repo gives them history. Program details should never go in a public repo.

## Step 3: Ask the questions

Ask in three short rounds so it never feels like a form. If a question-and-choices tool is available, use it for the questions that have choices; otherwise ask as a short numbered list. If `$ARGUMENTS` names a program, use it as the answer to question 5. Let the user skip anything; leave skipped fields blank.

**Round 1: about you**

1. Your name and role (program manager, TPM, PMO lead or other).
2. Your organization and industry.
3. Who you report to, and what they most want to hear from you.
4. How many programs you run, and which one to set up first.

**Round 2: your first program**

5. The program's name and, in one sentence, why it exists.
6. How it runs: plan-driven (phases and gates), agile (increments and sprints) or hybrid (a mix by workstream).
7. Its phase now, its start and target end dates, and the next big milestone with its date.
8. The sponsor and 3 to 5 key stakeholders, with their roles.

**Round 3: tools and style**

9. Which tools your teams use (Jira, Confluence, Slack, Google Workspace, Microsoft 365), and the program's Jira project key, Slack channel and Confluence space if you know them.
10. When you send status reports, how long you like them (brief, standard or detailed), and anything you want PgM OS to avoid.

## Step 4: Confirm, then create the files

Show the files you will create and the key values in each, then ask for a yes:

- `profile.md`, from `${CLAUDE_PLUGIN_ROOT}/templates/program/profile.md`, with `last_updated` set to today.
- `programs/<program-slug>/` with `program.md`, `raid.md`, `decisions.md`, `milestones.md`, `stakeholders.md`, `actions.md`, `benefits.md` and an empty `history/` folder, each copied from `${CLAUDE_PLUGIN_ROOT}/templates/program/` and filled in from the answers. The slug is the program name in lower case with hyphens, such as `crm-migration`.

Fill only what the user told you:

- **program.md:** name, slug, `status: active`, `delivery_approach`, phase, dates, sponsor, tool links, the one-sentence purpose.
- **milestones.md:** the next milestone they named, as M-01, with its date as both **Baseline due** and **Due**.
- **stakeholders.md:** the sponsor and the stakeholders they named.
- **raid.md:** any risk, issue or dependency they mentioned along the way, with **Raised** and **Last reviewed** set to today. Do not invent risks.
- **profile.md:** their answers to questions 1 to 4, 9 and 10, and the program in the **Programs** table.

## Step 5: Remember the folder

**Private repository as the workspace:** skip the pointer file, because the session-start check finds a workspace at the repository root on its own. Offer to commit and push the new files now, with a message such as `Set up PgM OS workspace`, and do it only after a yes.

**On their own computer:** if the workspace did not come from the plugin setting and you can run commands, save its full path in the pointer file so the session-start check finds it:

```bash
mkdir -p "${CLAUDE_PLUGIN_DATA}" && printf '%s\n' "<full workspace path>" > "${CLAUDE_PLUGIN_DATA}/workspace-path.txt"
```

Also tell them they can set it for good with `/plugin configure pgm-os@pgm-os`.

## Step 6: Check their tools

Run the connector-check skill and record what is connected in the **Tools** table of `profile.md`.

## Step 7: Finish

Close with:

1. What was created and where, in two or three lines.
2. What they can do now: ask anything about the program, for example "what's at risk?" or "what's due this week?", and PgM OS will answer from their files.
3. That the workflow commands (`/pgm-os:new-program`, `/pgm-os:brief-me`, `/pgm-os:status-report`, `/pgm-os:raid-review`, `/pgm-os:meeting`) arrive in the alpha.
4. That they can change any answer by editing the files or by running onboarding again.
5. **Repository workspace only:** that each session's changes last only once committed and pushed, and that PgM OS will offer to do this at the end of any session that changes program files.
