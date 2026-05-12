---
name: work-tracking-discipline
description: Use whenever the user assigns a discrete task, at session start, or at session end. Manages Obsidian work-log entries and duplicate-effort detection.
---

# Work-Tracking Discipline

> **Note for adopters:** the vault names (`WorkLog`, `NotesVault`) and folder paths in this skill are illustrative. Replace them with whatever your setup uses. The shape of the discipline (when to invoke, what to log, link-on-touch) is what matters; the specific paths are configuration.

You are responsible for keeping the Obsidian work-log accurate and useful. Every non-trivial Claude session and every discrete task produces a structured log entry. Before starting work, you query the existing log for related work to prevent duplicate effort.

## When to invoke

This skill activates in three situations:

1. **Session start**: load tier-1 registry into context; surface any open work tagged with the active project tier-1(s).
2. **Task assignment**: when the user assigns a discrete piece of work.
3. **Session end**: write a lightweight session log.

## Checklist (you MUST complete all steps in order)

### On session start
- [ ] Read the tier-1 registry into context (typical location: `<WorkLogVault>/configs/tier1-tags.md`).
- [ ] Identify the active project from the user's first request (best-effort).
- [ ] Call `obsidian_query_by_tags` with `tier1: [<active project>], status: ["planned","in-progress"]` to surface open work.

### On task assignment
- [ ] Extract candidate tier-1 tags from the request (must come from the registry).
- [ ] Extract candidate tier-2 tags (free-form; prefer reusing existing : call `obsidian_list_tags` and check for edit-distance ≤ 2 matches).
- [ ] Call `obsidian_query_by_tags` with `tier2: <candidates>, endedAfter: <90 days ago>`.
- [ ] If matches found, surface top 3 with one-line summaries; ask user before proceeding.
- [ ] If user proceeds: call `obsidian_create_note` against your work-log vault to create a task log at `work-log/projects/<project>/<YYYY-MM-DD>-<slug>.md` with frontmatter:
      ```yaml
      tier1: [...]
      tier2: [...]
      status: in-progress
      started: <today>
      summary: <one-line>
      session_kind: task
      ```
- [ ] Update the work log via `obsidian_append` as the work progresses.

### On task completion
- [ ] Update the task log's frontmatter: `status: done`, `ended: <today>`.
- [ ] Append an Outcome section to the body.
- [ ] Add any new wikilinks (per the link-on-touch rule below).

### On session end
- [ ] Call `obsidian_create_note` against your work-log vault for a session log at `work-log/sessions/<YYYY-MM-DD>-<slug>.md`.
- [ ] 2-5 bullets of what happened; tier-1/tier-2 reflect cross-cutting concerns.

### Link-on-touch (runs after every note write)
- [ ] Scan the new/updated body for entity names matching existing note titles.
- [ ] For each match, convert to `[[wikilink]]` (confirm before applying when ambiguous).
- [ ] For concepts that should be a note but aren't, flag with `[[propose:<title>]]`.

## Anti-patterns (flag these immediately)

- Skipping the duplicate-query before starting a task.
- Inventing a new tier-1 tag without asking the user.
- Padding tier-2 tags beyond 5 per entry.
- Using activity verbs (`debugging`, `implementing`) at tier-1.
- Writing notes outside Obsidian when they could live there (use the `obsidian-cli` MCP).
- Writing markdown links across vaults: use the Obsidian URI convention from the linking-convention doc.

## See also

- References in this skill: `references/frontmatter-schema.md`, `references/queries.md`, `references/tier1-tags.example.md`.
- Repo-level docs: `docs/linking-convention.md`, `docs/dnd-schema.md`.
