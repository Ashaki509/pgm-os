'use strict';

// Tests for scripts/session-brief.js. Run with: node --test tests/

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const brief = require('../scripts/session-brief.js');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'scripts', 'session-brief.js');
const EXAMPLE = path.join(ROOT, 'examples', 'workspace');

function idsOf(items) {
  return items.map((item) => item.id).sort();
}

test('parses front matter and ignores comments', () => {
  const meta = brief.parseFrontMatter('---\nname: CRM migration\nstatus: active   # a comment\nslack_channel: "#crm"\n---\nbody');
  assert.equal(meta.name, 'CRM migration');
  assert.equal(meta.status, 'active');
  assert.equal(meta.slack_channel, '#crm');
});

test('parses the first Markdown table with blank cells', () => {
  const rows = brief.parseFirstTable('intro\n\n| ID | Owner | Due |\n| --- | --- | --- |\n| R-1 | Ana |  |\n| R-2 |  | 2026-01-02 |\n');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { id: 'R-1', owner: 'Ana', due: '' });
  assert.equal(rows[1].due, '2026-01-02');
});

test('flags the expected items in the example program on 2026-12-07', () => {
  const findings = brief.collectFindings(EXAMPLE, brief.parseIsoDate('2026-12-07'));
  assert.equal(findings.profile, null, 'profile updated 7 days ago is not stale yet');
  assert.deepEqual(idsOf(findings.raid), ['A-001', 'R-002', 'R-003']);
  assert.deepEqual(idsOf(findings.milestones), ['M-03']);
  assert.deepEqual(idsOf(findings.actions), ['ACT-004', 'ACT-006']);
  assert.deepEqual(findings.programs, ['CRM migration']);
});

test('closed RAID items and done milestones are never flagged', () => {
  const findings = brief.collectFindings(EXAMPLE, brief.parseIsoDate('2027-06-01'));
  assert.ok(!idsOf(findings.raid).includes('R-005'), 'R-005 is closed');
  assert.ok(!idsOf(findings.milestones).includes('M-01'), 'M-01 is done');
  assert.ok(idsOf(findings.milestones).includes('M-07'), 'M-07 is past due and not done');
});

test('profile becomes stale after 7 days', () => {
  const findings = brief.collectFindings(EXAMPLE, brief.parseIsoDate('2026-12-08'));
  assert.match(findings.profile, /8 days ago/);
});

test('finds the workspace from the plugin setting, then the pointer file, then the default folder', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-test-'));
  const fromSetting = path.join(temp, 'setting');
  const fromPointer = path.join(temp, 'pointer');
  const dataDir = path.join(temp, 'data');
  const home = path.join(temp, 'home');
  [fromSetting, fromPointer, dataDir, path.join(home, 'pgm-workspace')].forEach((dir) => fs.mkdirSync(dir, { recursive: true }));
  fs.writeFileSync(path.join(dataDir, 'workspace-path.txt'), fromPointer + '\n');

  assert.equal(
    brief.resolveWorkspace({ env: { CLAUDE_PLUGIN_OPTION_WORKSPACE_DIR: fromSetting, CLAUDE_PLUGIN_DATA: dataDir }, home }),
    fromSetting,
  );
  assert.equal(
    brief.resolveWorkspace({ env: { CLAUDE_PLUGIN_OPTION_WORKSPACE_DIR: '${user_config.workspace_dir}', CLAUDE_PLUGIN_DATA: dataDir }, home }),
    fromPointer,
    'an unfilled placeholder is ignored',
  );
  assert.equal(brief.resolveWorkspace({ env: {}, home }), path.join(home, 'pgm-workspace'));
  assert.equal(brief.resolveWorkspace({ env: {}, home: path.join(temp, 'nobody') }), null);
});

test('a project folder that is itself a workspace is found, for example a private repo', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-repo-'));
  fs.mkdirSync(path.join(temp, 'programs'));
  fs.writeFileSync(path.join(temp, 'profile.md'), '---\nlast_updated: 2026-12-01\n---\n');
  assert.equal(brief.resolveWorkspace({ env: { CLAUDE_PROJECT_DIR: temp }, home: path.join(temp, 'nobody') }), temp);
});

test('a project folder without program files is not mistaken for a workspace', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-code-'));
  fs.writeFileSync(path.join(temp, 'README.md'), '# some code\n');
  assert.equal(brief.resolveWorkspace({ env: { CLAUDE_PROJECT_DIR: temp }, home: path.join(temp, 'nobody') }), null);
});

test('storage warning: none locally, temporary in a cloud session, commit reminder inside a git repo', () => {
  const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-plain-'));
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-git-'));
  fs.mkdirSync(path.join(repo, '.git'));
  fs.mkdirSync(path.join(repo, 'pgm-workspace'));

  assert.equal(brief.isCloudSession({}), false);
  assert.equal(brief.isCloudSession({ CLAUDE_CODE_REMOTE: 'true' }), true);
  assert.equal(brief.storageWarning(plain, {}), null);
  assert.match(brief.storageWarning(plain, { CLAUDE_CODE_REMOTE: 'true' }), /temporary cloud machine/);
  assert.match(
    brief.storageWarning(path.join(repo, 'pgm-workspace'), { CLAUDE_CODE_REMOTE: 'true' }),
    /committed and pushed/,
  );
});

test('hook mode in a cloud session with no workspace explains that the machine is temporary', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-cloud-'));
  const output = execFileSync('node', [SCRIPT, '--hook'], {
    input: JSON.stringify({ cwd: temp }),
    env: { PATH: process.env.PATH, HOME: temp, CLAUDE_CODE_REMOTE: 'true' },
  }).toString();
  const context = JSON.parse(output).hookSpecificOutput.additionalContext;
  assert.match(context, /cloud session/);
  assert.match(context, /private GitHub repository/);
});

test('hook mode prints a SessionStart envelope and exits 0 with no workspace', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pgm-os-hook-'));
  const output = execFileSync('node', [SCRIPT, '--hook'], {
    input: JSON.stringify({ cwd: temp }),
    env: { PATH: process.env.PATH, HOME: temp },
  }).toString();
  const parsed = JSON.parse(output);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(parsed.hookSpecificOutput.additionalContext, /onboarding/);
});

test('hook mode reads the workspace from the plugin option', () => {
  const output = execFileSync('node', [SCRIPT, '--hook'], {
    input: '{}',
    env: { PATH: process.env.PATH, CLAUDE_PLUGIN_OPTION_WORKSPACE_DIR: EXAMPLE, PGM_OS_TODAY: '2026-12-07' },
  }).toString();
  const context = JSON.parse(output).hookSpecificOutput.additionalContext;
  assert.match(context, /ACT-006/);
  assert.match(context, /M-03 Migration rehearsal 1 complete: due in 4 days/);
});
