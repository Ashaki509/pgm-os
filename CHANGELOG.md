# Changelog

All notable changes to PgM OS are listed here. Versions follow [semantic versioning](https://semver.org/).

## [Unreleased]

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
