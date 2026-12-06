---
program: crm-migration
last_reviewed: 2026-12-01
---

# RAID log

This file is the master copy of the program's risks, assumptions, issues and dependencies. Copies published to Confluence or a Google Sheet are read-only.

| ID | Type | Title | Owner | Probability | Impact | Score | Response | Due | Status | Raised | Last reviewed | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | Risk | ERP vendor delivers the quoting API late, squeezing integration testing | Tom Reyes | 4 | 5 | 20 | Reduce: weekly vendor checkpoint; build against the mock API meanwhile | 2027-01-08 | Open | 2026-09-28 | 2026-12-01 | CRM-121 |
| R-002 | Risk | Duplicate accounts in ContactBase inflate the migrated data | Aisha Bello | 3 | 3 | 9 | Reduce: dedupe rules agreed before rehearsal 1 | 2026-12-10 | Open | 2026-10-05 | 2026-11-16 | Steering 2026-10-15 |
| R-003 | Risk | Reps keep using ContactBase after go-live | Dev Sharma | 3 | 4 | 12 | Avoid: ContactBase read-only on go-live day; managers check weekly usage | 2027-04-30 | Watching | 2026-10-12 | 2026-11-16 | Charter |
| R-004 | Risk | Training clashes with the January sales kickoff | Dev Sharma | 2 | 3 | 6 | Accept: schedule training after kickoff | 2027-01-20 | Watching | 2026-11-02 | 2026-11-30 | Sales ops meeting |
| A-001 | Assumption | The ERP vendor's API supports bulk price lookups for up to 200 lines | Tom Reyes | 2 | 5 | 10 | Reduce: confirm in the vendor design review | 2026-12-15 | Open | 2026-09-28 | 2026-11-09 | Vendor SOW |
| A-002 | Assumption | 12 sales managers can each give 4 hours to user acceptance testing in February | Dev Sharma | 3 | 3 | 9 | Reduce: book the hours with managers now | 2026-12-18 | Open | 2026-11-02 | 2026-11-30 | Plan v2 |
| I-001 | Issue | Rehearsal environment is 40% smaller than production, so rehearsal timings will be off | Aisha Bello | 5 | 3 | 15 | Reduce: scale timings by data volume; request a larger environment | 2026-12-09 | Open | 2026-11-24 | 2026-12-01 | CRM-133 |
| D-001 | Dependency | Security team must approve the CRM single sign-on setup before the pilot | Lena Ortiz | 3 | 4 | 12 | Reduce: request submitted; follow up weekly | 2027-01-15 | Open | 2026-10-19 | 2026-11-23 | CRM-140 |
| R-005 | Risk | Data engineering loses one engineer to another project in Q1 | Aisha Bello | 2 | 4 | 8 | Closed: resourcing confirmed by CIO on 2026-11-20 | 2026-11-20 | Closed | 2026-10-26 | 2026-11-20 | Steering 2026-11-12 |
