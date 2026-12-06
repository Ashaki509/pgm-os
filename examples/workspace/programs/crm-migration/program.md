---
name: CRM migration
slug: crm-migration
status: active
delivery_approach: hybrid
phase: Build and migration rehearsals
start_date: 2026-09-14
target_end_date: 2027-04-30
sponsor: Priya Natarajan
last_updated: 2026-11-30
jira_projects: [CRM]
jira_epic: CRM-100
confluence_space: CRMMIG
slack_channel: "#crm-migration"
drive_folder: "Shared drives/CRM migration"
calendar_keyword: "CRM migration"
---

# CRM migration

## Why this program exists

Larkfield's 140 sales reps work from ContactBase, an in-house contact database built in 2011 that has no mobile access and no quoting. Reps re-key every quote into the ERP, which costs about 6 hours per rep per week and causes pricing errors. Moving to a cloud CRM connected to the ERP gives reps one place to work and cuts quote errors.

## Scope

- In scope: account, contact and opportunity data; quoting connected to the ERP; mobile access; training for 140 reps and 12 managers; retiring ContactBase.
- Out of scope: marketing automation (next year), customer service cases, changes to the ERP itself.

## Success measures

| Measure | Baseline | Target | By when | Source |
| --- | --- | --- | --- | --- |
| Hours per rep per week spent re-keying quotes | 6 | 1 | 2027-06-30 | Time study |
| Quotes with pricing errors | 4.2% | Under 1% | 2027-06-30 | ERP credit notes |
| Reps active in the CRM weekly | 0 | 95% | 2027-05-31 | CRM usage report |

## Workstreams

| Workstream | Lead | Teams | Delivery approach | Notes |
| --- | --- | --- | --- | --- |
| Data migration | Aisha Bello | Data engineering | Plan-driven | Three rehearsals before cutover |
| ERP integration | Tom Reyes | Integration team, ERP vendor | Plan-driven | Vendor API needed by 2027-01-08 |
| CRM configuration | Lena Ortiz | CRM squad | Agile | Two-week sprints |
| Sales enablement | Dev Sharma | Sales ops, training | Agile | Pilot with the North region first |

## Governance

- Steering group and cadence: Priya Natarajan (chair), Marcus Webb, Finance partner; monthly, plus ad hoc for red items.
- Tolerances (escalate when crossed): schedule 2 weeks, budget 5%, any change to quoting scope.

| Decision type | Decides | Consulted | Informed |
| --- | --- | --- | --- |
| Go-live date | Steering group | Workstream leads | Sales managers |
| Scope changes within tolerance | Jordan Ellis | Workstream leads | Sponsor |
| Budget release over $25,000 | Marcus Webb | Finance partner | Steering group |
