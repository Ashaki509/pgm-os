# Changelog

All notable changes to PgM OS are listed here. Versions follow [semantic versioning](https://semver.org/).

## [Unreleased]

### Fixed

- Onboarding no longer suggests a temporary folder in Claude Code cloud sessions (claude.ai/code). It warns that the machine is temporary and offers a folder on the user's computer through the desktop app, or a private GitHub repository.
- The session-start check and program-memory now find a workspace at the root of the session's repository, warn when a cloud workspace is outside any repository, and remind the user to commit and push changes when it is inside one.

### Phase 0: foundations

- Plugin manifest and one-entry marketplace, so PgM OS installs straight from GitHub.
- Bundled Atlassian (Jira and Confluence) and Slack MCP servers.
- `program-memory` skill: finds the workspace, loads and saves program files, runs session checks.
- `onboarding` skill (`/pgm-os:onboarding`): sets up the profile and the first program.
- `connector-check` skill (`/pgm-os:connector-check`): reports which tools are connected.
- Session-start hook and `scripts/session-brief.js`: flags stale profile, unreviewed RAID items, near milestones and overdue actions.
- Program file templates and output templates.
- Example program: a fictional CRM migration with sample Jira and Slack data.
- CI: `claude plugin validate --strict` and script tests on every pull request.
- Starter eval cases for the Phase 0 skills.
