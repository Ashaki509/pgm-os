#!/usr/bin/env node
// PgM OS session-start check.
//
// Reads the program workspace and lists what needs attention:
//   - the profile not updated in 7 days
//   - open RAID items not reviewed in 14 days
//   - milestones due in the next 7 days, or past due and not done
//   - open actions past their due date
//
// Usage:
//   node scripts/session-brief.js [--workspace DIR] [--today YYYY-MM-DD] [--json]
//   node scripts/session-brief.js --hook      (used by hooks/hooks.json)
//
// In --hook mode it prints the SessionStart JSON envelope and always exits 0,
// so a problem here never blocks a session. No dependencies beyond Node.

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const PROFILE_STALE_DAYS = 7;
const RAID_STALE_DAYS = 14;
const MILESTONE_WINDOW_DAYS = 7;
const MAX_ITEMS_PER_CHECK = 5;
const WORKSPACE_FOLDER_NAME = 'pgm-workspace';
const POINTER_FILE = 'workspace-path.txt';

// ---------- small parsers ----------

function parseFrontMatter(text) {
  const result = {};
  if (!text.startsWith('---')) return result;
  const end = text.indexOf('\n---', 3);
  if (end === -1) return result;
  const block = text.slice(3, end);
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+#.*$/, '');
    const match = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    result[match[1]] = value;
  }
  return result;
}

function splitRow(line) {
  let inner = line.trim();
  if (inner.startsWith('|')) inner = inner.slice(1);
  if (inner.endsWith('|')) inner = inner.slice(0, -1);
  return inner.split('|').map((cell) => cell.trim());
}

function isSeparatorRow(cells) {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

// Returns the rows of the first Markdown table in the text as objects keyed
// by lower-case header names.
function parseFirstTable(text) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (!lines[i].trim().startsWith('|')) continue;
    const header = splitRow(lines[i]);
    const separator = splitRow(lines[i + 1]);
    if (!isSeparatorRow(separator)) continue;
    const keys = header.map((h) => h.toLowerCase());
    const rows = [];
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j += 1) {
      const cells = splitRow(lines[j]);
      if (cells.every((cell) => cell === '')) continue;
      const row = {};
      keys.forEach((key, index) => {
        row[key] = cells[index] !== undefined ? cells[index] : '';
      });
      rows.push(row);
    }
    return rows;
  }
  return [];
}

// ---------- dates ----------

function parseIsoDate(value) {
  if (!value) return null;
  const match = String(value).match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function daysBetween(fromMs, toMs) {
  return Math.round((toMs - fromMs) / 86400000);
}

function days(n) {
  return n === 1 ? '1 day' : `${n} days`;
}

// ---------- workspace ----------

function readIfExists(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    return null;
  }
}

function isDirectory(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch (error) {
    return false;
  }
}

function looksLikeUnsetValue(value) {
  return !value || /^\$\{.*\}$/.test(value.trim());
}

function isFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch (error) {
    return false;
  }
}

// A folder is a workspace when it holds profile.md or a programs/ folder.
function looksLikeWorkspace(dir) {
  return isFile(path.join(dir, 'profile.md')) || isDirectory(path.join(dir, 'programs'));
}

// Claude Code cloud sessions (claude.ai/code) set CLAUDE_CODE_REMOTE=true.
// Their machine is temporary: only files inside the session's repository
// survive, and only if they are committed and pushed.
function isCloudSession(env) {
  return String((env || process.env).CLAUDE_CODE_REMOTE || '').toLowerCase() === 'true';
}

function isInsideGitRepo(dir) {
  let current = path.resolve(dir);
  for (;;) {
    if (fs.existsSync(path.join(current, '.git'))) return true;
    const parent = path.dirname(current);
    if (parent === current) return false;
    current = parent;
  }
}

// Finds the workspace in this order: --workspace, the plugin setting, the
// pointer file onboarding saves, the project folder itself when it is a
// workspace (for example a private repo used as one), then a pgm-workspace
// folder in the project or the home folder.
function resolveWorkspace(options) {
  const env = options.env || process.env;
  const candidates = [];
  if (options.workspace) candidates.push(options.workspace);
  if (!looksLikeUnsetValue(env.CLAUDE_PLUGIN_OPTION_WORKSPACE_DIR)) {
    candidates.push(env.CLAUDE_PLUGIN_OPTION_WORKSPACE_DIR);
  }
  if (env.CLAUDE_PLUGIN_DATA) {
    const pointer = readIfExists(path.join(env.CLAUDE_PLUGIN_DATA, POINTER_FILE));
    if (pointer && pointer.trim()) candidates.push(pointer.trim());
  }
  const projectDir = env.CLAUDE_PROJECT_DIR || options.cwd;
  if (projectDir && looksLikeWorkspace(projectDir)) candidates.push(projectDir);
  if (projectDir) candidates.push(path.join(projectDir, WORKSPACE_FOLDER_NAME));
  candidates.push(path.join(options.home || os.homedir(), WORKSPACE_FOLDER_NAME));

  for (const candidate of candidates) {
    const expanded = candidate.replace(/^~(?=$|[\\/])/, options.home || os.homedir());
    if (isDirectory(expanded)) return path.resolve(expanded);
  }
  return null;
}

function listPrograms(workspace) {
  const programsDir = path.join(workspace, 'programs');
  if (!isDirectory(programsDir)) return [];
  return fs
    .readdirSync(programsDir)
    .filter((name) => isDirectory(path.join(programsDir, name)))
    .sort()
    .map((slug) => {
      const dir = path.join(programsDir, slug);
      const meta = parseFrontMatter(readIfExists(path.join(dir, 'program.md')) || '');
      return {
        slug,
        dir,
        name: meta.name || slug,
        status: (meta.status || 'active').toLowerCase(),
      };
    });
}

function tableFrom(dir, fileName) {
  const text = readIfExists(path.join(dir, fileName));
  return text ? parseFirstTable(text) : [];
}

// ---------- checks ----------

function collectFindings(workspace, todayMs) {
  const findings = { profile: null, raid: [], milestones: [], actions: [], programs: [] };

  const profileText = readIfExists(path.join(workspace, 'profile.md'));
  if (profileText) {
    const updatedMs = parseIsoDate(parseFrontMatter(profileText).last_updated);
    if (updatedMs === null) {
      findings.profile = 'Profile has no last_updated date.';
    } else {
      const age = daysBetween(updatedMs, todayMs);
      if (age > PROFILE_STALE_DAYS) findings.profile = `Profile last updated ${days(age)} ago.`;
    }
  } else {
    findings.profile = 'No profile.md yet.';
  }

  for (const program of listPrograms(workspace)) {
    if (program.status === 'closed') continue;
    findings.programs.push(program.name);

    for (const row of tableFrom(program.dir, 'raid.md')) {
      const status = (row.status || '').toLowerCase();
      if (!row.id || status === 'closed') continue;
      const reviewedMs = parseIsoDate(row['last reviewed']);
      const age = reviewedMs === null ? null : daysBetween(reviewedMs, todayMs);
      if (age === null || age > RAID_STALE_DAYS) {
        findings.raid.push({
          program: program.name,
          id: row.id,
          title: row.title,
          owner: row.owner,
          detail: age === null ? 'never reviewed' : `last reviewed ${days(age)} ago`,
          sortKey: age === null ? Infinity : age,
        });
      }
    }

    for (const row of tableFrom(program.dir, 'milestones.md')) {
      const status = (row.status || '').toLowerCase();
      if (!row.id || status === 'done') continue;
      const dueMs = parseIsoDate(row.due);
      if (dueMs === null) continue;
      const daysLeft = daysBetween(todayMs, dueMs);
      if (daysLeft < 0) {
        findings.milestones.push({
          program: program.name,
          id: row.id,
          title: row.milestone,
          owner: row.owner,
          detail: `past due by ${days(-daysLeft)} (${row.due}), status ${row.status || 'not set'}`,
          sortKey: daysLeft,
        });
      } else if (daysLeft <= MILESTONE_WINDOW_DAYS) {
        findings.milestones.push({
          program: program.name,
          id: row.id,
          title: row.milestone,
          owner: row.owner,
          detail: `${daysLeft === 0 ? 'due today' : `due in ${days(daysLeft)}`} (${row.due}), status ${row.status || 'not set'}`,
          sortKey: daysLeft,
        });
      }
    }

    for (const row of tableFrom(program.dir, 'actions.md')) {
      const status = (row.status || '').toLowerCase();
      if (!row.id || status !== 'open') continue;
      const dueMs = parseIsoDate(row.due);
      if (dueMs === null) continue;
      const overdue = daysBetween(dueMs, todayMs);
      if (overdue > 0) {
        findings.actions.push({
          program: program.name,
          id: row.id,
          title: row.action,
          owner: row.owner,
          detail: `${days(overdue)} overdue (due ${row.due})`,
          sortKey: -overdue,
        });
      }
    }
  }

  const bySortKey = (a, b) => (a.sortKey === b.sortKey ? 0 : a.sortKey > b.sortKey ? -1 : 1);
  findings.raid.sort(bySortKey);
  findings.milestones.sort((a, b) => a.sortKey - b.sortKey);
  findings.actions.sort((a, b) => a.sortKey - b.sortKey);
  return findings;
}

function formatItems(heading, items) {
  if (items.length === 0) return [];
  const lines = [`${heading} (${items.length}):`];
  for (const item of items.slice(0, MAX_ITEMS_PER_CHECK)) {
    const owner = item.owner ? `, owner ${item.owner}` : '';
    lines.push(`- [${item.program}] ${item.id} ${item.title || ''}: ${item.detail}${owner}`);
  }
  if (items.length > MAX_ITEMS_PER_CHECK) {
    lines.push(`- and ${items.length - MAX_ITEMS_PER_CHECK} more`);
  }
  return lines;
}

function buildBrief(workspace, todayIsoValue) {
  const todayMs = parseIsoDate(todayIsoValue);
  const findings = collectFindings(workspace, todayMs);
  const lines = [`PgM OS session check (${todayIsoValue}). Workspace: ${workspace}`];

  if (findings.programs.length === 0) {
    lines.push('No active programs yet. Suggest /pgm-os:onboarding if the user wants to set one up.');
  } else {
    lines.push(`Active programs: ${findings.programs.join(', ')}.`);
  }
  if (findings.profile) {
    const next = /^No profile/.test(findings.profile)
      ? 'Suggest /pgm-os:onboarding to create it.'
      : 'Ask the user what has changed.';
    lines.push(`${findings.profile} ${next}`);
  }
  lines.push(...formatItems('RAID items not reviewed in 14 days', findings.raid));
  lines.push(...formatItems('Milestones due in the next 7 days or past due', findings.milestones));
  lines.push(...formatItems('Actions past their due date', findings.actions));

  const nothingFlagged =
    !findings.profile && findings.raid.length + findings.milestones.length + findings.actions.length === 0;
  if (nothingFlagged && findings.programs.length > 0) lines.push('Nothing overdue or stale.');
  if (!nothingFlagged) {
    lines.push(
      'Mention these briefly when the user starts working on a program, not unprompted in unrelated tasks. ' +
        'Never change program files without the user agreeing.',
    );
  }
  return { text: lines.join('\n'), findings };
}

const NO_WORKSPACE_TEXT =
  'PgM OS is installed but no program workspace was found. ' +
  'If the user asks about their programs, suggest running /pgm-os:onboarding.';

const CLOUD_NO_WORKSPACE_TEXT =
  'This is a Claude Code cloud session, so its machine is temporary. If the user sets up PgM OS here, ' +
  'follow the onboarding skill: offer a folder on their own computer through the Claude desktop app, or a ' +
  'private GitHub repository selected for this session, and say plainly that files saved anywhere else are lost.';

// Returns a warning when program files sit on a temporary cloud machine
// outside any git repository, or null when the location lasts.
function storageWarning(workspace, env) {
  if (!isCloudSession(env)) return null;
  if (isInsideGitRepo(workspace)) {
    return (
      'Storage: this workspace is inside a git repository on a cloud machine. Changes last only after they are ' +
      'committed and pushed, so at the end of any session that changed program files, offer to commit and push them.'
    );
  }
  return (
    'Storage warning: this workspace is on a temporary cloud machine and is not in a git repository, so it will be ' +
    'lost when this session ends. Tell the user once, and offer to move it to a private GitHub repository or to a ' +
    'folder on their own computer through the Claude desktop app.'
  );
}

// ---------- entry point ----------

function parseArgs(argv) {
  const options = { hook: false, json: false, workspace: null, today: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--hook') options.hook = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--workspace') options.workspace = argv[(i += 1)];
    else if (arg === '--today') options.today = argv[(i += 1)];
  }
  return options;
}

function readStdinJson() {
  try {
    if (process.stdin.isTTY) return {};
    const raw = fs.readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const input = options.hook ? readStdinJson() : {};
  const today = options.today || process.env.PGM_OS_TODAY || todayIso();
  const workspace = resolveWorkspace({
    workspace: options.workspace,
    cwd: input.cwd || process.cwd(),
  });

  let text;
  let findings = null;
  if (!workspace) {
    text = isCloudSession(process.env) ? `${NO_WORKSPACE_TEXT} ${CLOUD_NO_WORKSPACE_TEXT}` : NO_WORKSPACE_TEXT;
  } else {
    const brief = buildBrief(workspace, today);
    const warning = storageWarning(workspace, process.env);
    text = warning ? `${brief.text}\n${warning}` : brief.text;
    findings = brief.findings;
  }

  if (options.hook) {
    process.stdout.write(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }),
    );
  } else if (options.json) {
    process.stdout.write(JSON.stringify({ workspace, today, findings, text }, null, 2) + '\n');
  } else {
    process.stdout.write(text + '\n');
  }
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`PgM OS session check failed: ${error.message}\n`);
    process.exit(process.argv.includes('--hook') ? 0 : 1);
  }
}

module.exports = {
  parseFrontMatter,
  parseFirstTable,
  parseIsoDate,
  resolveWorkspace,
  collectFindings,
  buildBrief,
  isCloudSession,
  storageWarning,
};
