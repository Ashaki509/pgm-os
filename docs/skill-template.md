# SKILL.md template

Copy this into `skills/<skill-name>/SKILL.md`. The folder name becomes the command name: `/pgm-os:<skill-name>`.

```markdown
---
description: <One or two sentences: what the skill does, then "Use when..." with the phrases program managers actually say, such as "update the RAID log" or "what's blocking us". Under 1,024 characters.>
argument-hint: "[program name]"
# Add the next line only if the skill posts, sends, creates or publishes in an outside tool:
# disable-model-invocation: true
---

# <Skill title>

<One sentence on the job this skill does and the framework it uses, credited.>

## When not to use this skill

- <Name the nearest sibling skill and when it is the better fit.>

## Step 1: Load the program

Use the program-memory skill to find the workspace and load the current program's files. If a file this skill needs is missing, ask 2 or 3 short questions instead of guessing.

Read `delivery_approach` from `program.md` and use the matching terms below.

## Step 2: <Do the work>

<Numbered, concrete steps.>

## Step 3: Produce the output

Use `${CLAUDE_PLUGIN_ROOT}/templates/outputs/<template>.md`.
<For plan-driven and agile variants, say which template each uses.>

## Step 4: Offer to save

List the new or changed risks, decisions, dates or actions, and ask before writing them to the program files. Never send anything to an outside tool without a yes.
```

## Checklist before opening a pull request

- [ ] The description lists real trigger phrases and names what the skill is not for
- [ ] Steps name the job, not a specific tool
- [ ] Plan-driven and agile programs both get sensible output
- [ ] Anything sent outside the workspace is drafted first
- [ ] Two eval cases added: one should fire, one should not
- [ ] `claude plugin validate . --strict` passes
