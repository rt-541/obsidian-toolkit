---
title: D&D Note Schema
tier1: [documentation]
tier2: [dnd, schema, frontmatter]
status: living
---

# D&D Note Schema

Frontmatter schema for notes in a consolidated `dnd` vault. Lighter than the work-tracking schema; these are static reference content, not lifecycle artifacts.

## Vault layout

```
dnd/
├── campaigns/
│   ├── <campaign-a>/         actual-play content for one campaign (rename to whatever you call yours)
│   └── <campaign-b>/         another campaign (DM or player; one folder per campaign)
└── compendium/
    ├── 5e/                   D&D 5e (2014) ruleset reference
    ├── 5e2024/               D&D 5e (2024) ruleset reference
    └── <other-system>/       any other tabletop system as needed
```

- **Campaign notes** carry a campaign tag (e.g. `dnd-<campaign-a>`) plus a content-type tier-1.
- **Compendium notes** carry the system as tier-2 (e.g. `5e`, `5e2024`) and the content-type at tier-1, but no campaign tag (they belong to no campaign).

## Required fields

| Field | Type | Notes |
|---|---|---|
| `title` | string | Derived from filename if blank. |
| `tier1` | array | Exactly one campaign tag (e.g. `dnd-<campaign-a>`) **plus** exactly one content-type tag from: `npc`, `character`, `location`, `faction`, `monster`, `item`, `quest`, `session`, `lore`. |
| `tier2` | array | 1–4 specifics (e.g. `tier:major-villain`, `region:harbor`, `affiliation:guild-of-x`). Free-form. Skip if nothing specific applies. |

## Optional fields

| Field | Used by | Notes |
|---|---|---|
| `status` | sessions, quests | `planned` \| `in-progress` \| `done` \| `abandoned`. Static notes (NPCs, locations) omit this. |
| `date` | sessions | ISO date the session was played. |
| `session_number` | sessions | Integer, monotonic per campaign. |
| `aliases` | NPCs, locations, items | List of alternate names for quick lookup. |
| `related` | any | Cross-references; use `[[wikilinks]]` within the vault, Obsidian URIs across vaults. |
| `standalone` | templates, indexes | `true` to exempt from orphan checks. |

## Folder → tier-1 mapping (default for bulk-apply)

Applies to files under `campaigns/<campaign>/...`. Regex should be anchored to start-of-path or a separator so both `Items/foo` and `nested/Items/foo` match.

| Folder substring | content-type tier-1 |
|---|---|
| `NPCs/`, `NPC/`, `Spies/` | `npc` |
| `Characters/` | `character` |
| `Locations/`, `Colleges/` | `location` |
| `Factions/` | `faction` |
| `Monsters/` | `monster` |
| `Items/` | `item` |
| `Quests/` | `quest` |
| `Sessions/`, date-named files (`YYYY-MM-DD.md`) at the campaign root | `session` |
| `Lore/`, `Circles/` | `lore` |
| `Professors/` | `npc` + tier-2 `professor` |
| `Templates/` | (no content-type tier-1) `standalone: true` |
| `Classes/` | `lore` + tier-2 `class` |

Anything that doesn't match: fall back to `lore` with `tier2: [needs-reclassify]` for follow-up review.

For `compendium/<system>/...`, use the same content-type tier-1s but **omit the campaign tag** and **add the system as a tier-2** (e.g. `tier1: [item]`, `tier2: [5e2024, weapon, legendary]`).

## Worked examples

### NPC

```yaml
---
title: Matron Yryzzyl
tier1: [dnd-<campaign-a>, npc]
tier2: [some-faction, antagonist]
aliases: [Matron]
---
```

### Session

```yaml
---
title: Session 12 — The Library Heist
tier1: [dnd-<campaign-a>, session]
tier2: [library, heist]
date: 2025-08-16
session_number: 12
status: done
---
```

### Item

```yaml
---
title: Stormweave Voidblade
tier1: [dnd-<campaign-b>, item]
tier2: [weapon, legendary]
---
```

### Template / standalone

```yaml
---
title: NPC Template
tier1: [dnd-<campaign-b>]
tier2: [template]
standalone: true
---
```

### Compendium entry (5e2024 spell)

```yaml
---
title: Magic Missile
tier1: [lore]
tier2: [5e2024, spell, evocation, level-1]
---
```
