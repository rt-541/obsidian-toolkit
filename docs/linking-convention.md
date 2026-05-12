---
title: Linking Convention
tier1: [documentation]
tier2: [linking, wikilinks, obsidian-uri]
status: living
---

# Linking Convention

## Within a vault: use wikilinks

Use Obsidian `[[wikilinks]]` for any reference to another note in the same vault.

Examples:
- `[[2026-05-11-vault-audit]]`
- `[[adr/0042-some-decision]]`

No relative markdown paths (`./notes/foo.md`) inside a vault. Wikilinks make graph view, backlinks, and the autocomplete UI all work.

## Across vaults: use Obsidian URIs

`[[wikilinks]]` do NOT resolve across vault boundaries. For cross-vault references, use the Obsidian URI scheme as a regular markdown link:

```markdown
[ADR-0042](obsidian://open?vault=NotesVault&file=adr/0042-some-decision)
```

The URI has two required parts:
- `vault=<vault name>` : target vault name as shown in Obsidian.
- `file=<path>` : path inside that vault, no `.md` extension, URL-encoded if it has spaces.

Examples by direction (substitute your own vault names):
- `WorkLog` → `NotesVault` plan: `[Plan](obsidian://open?vault=NotesVault&file=plans/2026-05-11-some-plan)`
- `NotesVault` → `WorkLog` config: `[Tag Registry](obsidian://open?vault=WorkLog&file=configs/tier1-tags)`

## When to link

After editing or creating any note, scan the body for:
- Entity names that match existing note titles (link them).
- File or path references that have a corresponding note (link them).
- Concepts that *should* be a note but aren't yet (flag with `[[propose:<title>]]`).

This rule is enforced by the `work-tracking-discipline` skill.

## Don't

- Don't auto-link every word that matches a note title. Too noisy. Link the *first* meaningful reference; subsequent mentions don't need linking.
- Don't link inside code blocks (wikilinks don't render there anyway).
- Don't create a backlink-only orphan note just to satisfy the link rule. If a concept doesn't deserve its own note, leave it as plain text.

## Orphan rule exceptions

The "every note should have outbound wikilinks" rule does NOT apply to:

- **Static reference content** (e.g. D&D items, NPCs, monsters, locations): leaf nodes by nature. Cross-reference where natural; don't force it.
- **Ephemeral personal notes**: short jot-downs, meal prep, learning notes. Standalone by design.
- **Templates and indexes**: any note with `standalone: true` in frontmatter is intentionally exempt.

The orphan list (`obsidian_list_orphans`) is advisory for these classes, not normative.
