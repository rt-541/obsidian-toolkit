# Frontmatter Schema for Work-Log Entries

Every work-log note has a YAML frontmatter block at the top with this shape.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | optional | Human-readable title; defaults to filename if omitted |
| `date` | ISO date | required | `YYYY-MM-DD` — the date the note was created |
| `tier1` | array of strings | required | At least one; values must come from your tier-1 registry (see `tier1-tags.example.md`) |
| `tier2` | array of strings | optional | 2–5 free-form specifics; lowercase, hyphenated |
| `status` | enum | required | `planned` \| `in-progress` \| `done` \| `abandoned` |
| `started` | ISO date | optional | When work began (use for `status: in-progress`) |
| `ended` | ISO date | optional | When work concluded (use for `status: done` or `abandoned`) |
| `summary` | string | optional | One-line summary, useful for query result lists |
| `session_kind` | enum | optional | `task` \| `session` \| `adr` \| `plan` — disambiguates artifact type |
| `related` | array of wikilinks | optional | Cross-references; use Obsidian URIs for cross-vault refs |
| `standalone` | boolean | optional | `true` exempts the note from orphan checks |

## Example: task entry (in-progress)

```yaml
---
title: Migrate Pi-hole to LXC
date: 2026-05-11
tier1: [homelab, virtualization]
tier2: [pihole, lxc, dns]
status: in-progress
started: 2026-05-11
summary: Move Pi-hole from VM to LXC container on pve-01
session_kind: task
related:
  - "[[adr/0042-pihole-lxc-migration]]"
---
```

## Example: completed task

```yaml
---
title: Migrate Pi-hole to LXC
date: 2026-05-11
tier1: [homelab, virtualization]
tier2: [pihole, lxc, dns]
status: done
started: 2026-05-11
ended: 2026-05-12
summary: Move Pi-hole from VM to LXC container on pve-01
session_kind: task
related:
  - "[[adr/0042-pihole-lxc-migration]]"
---
```

## Example: session log

```yaml
---
date: 2026-05-11
tier1: [claude-configuration, mcp-development]
tier2: [obsidian, work-tracking, dogfood]
status: done
session_kind: session
summary: Built obsidian-cli MCP and dogfooded the skill end-to-end
---
```
