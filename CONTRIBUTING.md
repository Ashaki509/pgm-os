# Contributing to PgM OS

Thanks for helping. PgM OS gets better when program managers share what actually works.

## When contributions open

- **Now (Phase 0 and alpha):** issues are welcome: bugs, ideas for skills, corrections to how a framework is described.
- **From the beta (0.5.0):** pull requests are open, under the rules below.

## The rules for every pull request

1. **The maintainer approves every change.** The `main` branch is protected, so nothing merges without review.
2. **New skills follow the template.** Copy [docs/skill-template.md](docs/skill-template.md). Keep `SKILL.md` short and put long framework detail in a `references/` file inside the skill folder.
3. **New skills come with tests.** Add at least two eval cases under `evals/`: one prompt that should fire the skill and one that should not. See [Testing](#testing).
4. **Name the job, not the tool.** Write "search Jira for issues in this epic", not a specific MCP tool name. Tool names differ between Claude Code, the desktop app and future server versions.
5. **Draft before send.** A skill that posts, sends, creates or publishes anything in an outside tool must show the draft first, wait for a yes, and set `disable-model-invocation: true` so Claude never starts it on its own.
6. **Respect both ways of working.** Planning, governance and readiness skills must read the program's `delivery_approach` and use plan-driven or agile terms and templates to match.
7. **Credit frameworks in your own words.** Name and credit the framework (for example "ADKAR, Prosci"), explain it in original words, and never paste text from PMI, PeopleCert, Scaled Agile or other publications.
8. **No real data.** Examples and tests use the fictional program in `examples/`. Never commit real names, companies or program details.
9. **Validation passes.** `claude plugin validate . --strict` and `node --test tests/*.test.js` must pass. CI runs both.

## Testing

```bash
# Check the plugin files
claude plugin validate . --strict

# Test the session-start script
node --test tests/*.test.js

# Run the eval suite (uses your Claude plan's usage)
claude plugin eval . --scaffold
```

Eval cases live in `evals/<case-name>/` with a `prompt.md` and a `graders/` folder. Each run uses real model calls, so run the full suite before a release, and only the cases you changed while you work:

```bash
claude plugin eval . --scaffold --case "<case-name>"
```

## Style for everything users read

- Short sentences and plain words.
- No em dashes.
- Specific numbers, names and dates over adjectives.

## Reporting a security or privacy problem

Open an issue marked **security**, without sensitive details, and the maintainer will follow up.
