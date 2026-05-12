---
title: Tier-1 Tag Registry (example)
tier1: [documentation]
tier2: [tagging, taxonomy, registry]
status: living
---

# Tier-1 Tag Registry (example)

> This is an **illustrative** registry. Replace these with the tier-1 tags that
> match your own projects, technology areas, and Claude-context flavors.
> Adding a new tier-1 tag is a deliberate act and should be approved by you.
> Tier-2 tags are free-form and not listed here.

## Project-flavor (the thing being worked on)

Replace with your real projects. Examples below assume a developer with a homelab and a couple of side projects.

- `homelab` : Self-hosted infrastructure (hypervisors, containers, networking, IaC repos).
- `house` : Home-improvement work, physical-world projects, maintenance.
- `finance` : Personal finance tracking, investments, budgeting.
- `side-project-x` : A specific side project. Add one tier-1 per major project you track.

## Technology-flavor (cross-cutting capability areas)

These rarely change across users.

- `virtualization` : Hypervisors, VMs, containers as a capability.
- `networking` : Network architecture, DNS, firewall, VLANs, routing.
- `automation` : Ansible, scheduled jobs, scripts, workflow automation.
- `software-development` : Application code, libraries, language-level work.
- `documentation` : Writing docs, ADRs, READMEs, plans, guides.
- `monitoring` : Observability, metrics, dashboards, alerting.
- `storage` : Disks, NAS, backup strategies, filesystems.
- `security` : Auth, secrets management, compliance, hardening.

## Claude-context flavor (context-optimization markers)

Useful when Claude is the primary editor of the note.

- `claude-configuration` : Claude harness/config work.
- `planning` : Planning-phase work (brainstorms, designs, ADR drafts, plans-in-progress).
- `memory` : Memory system management.
- `skills` : Skill creation, editing, deployment.
- `mcp-development` : MCP server building/maintaining.
- `hooks` : Claude Code hooks configuration.
- `agents` : Subagent design and use.

## Usage rules

1. Always have at least one tier-1 tag. Multiple tier-1s on one note are fine and often useful.
2. Reuse before propose. If no existing tier-1 fits, treat it as a deliberate registry change, not a one-off.
3. Project and technology can coexist (e.g. `tier1: [homelab, virtualization]` for virt work in the homelab).
4. Lowercase, hyphenated. No abbreviations (`virtualization` not `virt`).
5. Activity verbs (`debugging`, `implementing`, `research`) belong in tier-2, not tier-1. (Exception: `planning` is tier-1 because it's a phase with distinct artifacts.)
