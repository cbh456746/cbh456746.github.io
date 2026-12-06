# Architecture

The site is a static Jekyll GitHub Pages site. GitHub builds the source files and publishes the generated HTML; no database or server is required.

Routine writing, design, code, validation and authorized deployment are agent-operated. The owner supplies goals/materials and reviews the result. README.md explains this for people; AGENTS.md and whole-blog operations are the execution guidance. Every blog change task maintains Home's Currently exploring through the `index.md` `home_current` task/date/summary and the relevant project cards. The validator checks required fields, a TASKS.md link and display bindings; agents verify factual accuracy and presentation.

```text
Markdown/YAML content → Jekyll layouts + CSS/JS → GitHub Pages
     _data/profile.yml       _layouts/           public website
     _projects/              css/site.css
     _research/              js/site.js
     _notes/
     _posts/
```

`index.md` is the free-form Soul home with the reviewed Hanasaka photograph design. It deliberately has no contact information. `_data/profile.yml` supplies the approved Resume fields: BH CHOI and Education: B.S.C - Mathematics. The Resume layout displays only these fields; do not restore the historical dummy profile.

`archive.html` combines all four content sources. Its desktop sidebar uses `_data/tag-index.yml`; on mobile it becomes a horizontally scrollable row. Search and tag filtering run in the browser without a server.

The older service worker is retired with `js/sw-retire.js` so visitors do not keep receiving old cached layouts. Old PWA source files remain in the repository for now but are no longer registered.

For current content, layout, publication, privacy, and recovery procedures, read [the blog operations handoff](docs/BLOG_OPERATIONS_HANDOFF.md).

## Project workbench

The project workbench is separate from published article retrieval. `_data/workbench.json` drives `/workbench/`, `/workbench/state.json`, `css/workbench.css` and `js/workbench.js`. The page opens in History, where dated activities can include public media. Goals branches from the selected project through topics and tasks to their dependencies, acceptance criteria and evidence. Optional presentation data in `_data/board_map.json` labels dates and groups tasks. The state file supplies task status, chronology, project references and handoff data. The browser retains expanded branches for the current visit. State changes go through the local CLI. `scripts/workbench.mjs` validates state and controls revision-checked, single-writer claims, evidence/review, retry/cancel and next-task packets. TASKS.md remains the logical maintenance ledger. Optional `workbench-agent-review.mjs` runs two bounded read-only Codex roles; local run files are excluded. `project-review.yml` checks contracts on relevant PR/manual events. See [PROJECT_WORKFLOW.md](docs/PROJECT_WORKFLOW.md) for operations and unverified live-model/continuous-writing limits.

## Article reference exports

The same Pages build adds a selective-reading interface for other projects. Jekyll creates a published-only metadata manifest at `context/index.json`; `scripts/export-context.py` then reads each rendered `.prose` body and emits the complete index, per-article Markdown, marked appendices and `context/all.md` under `_site/`. Python standard-library contract tests run before Jekyll. Source code/prompt payloads, media URLs, summaries and provenance are checked before artifact upload.

`llms.txt` is the stable entry point. `context/index.md` is the human-facing guide; `context/project-instructions.txt` is a reusable AGENTS.md section. The manually reviewed discovery metadata lives in each article's front matter. Generation needs no model API or vector database. Existing article URLs, Archive search and RSS remain separate. For contracts and operating steps read [AI_REFERENCE_GUIDE.md](docs/AI_REFERENCE_GUIDE.md).

Schema v2 keeps the root small: five collection catalogs and a paged topic directory lead to article pages of at most 25 records/64 KiB. Tags are paged too. `context/search.py` scans selected metadata locally, validates a single deployment version, and returns at most 20 matches rather than sending every summary to an agent. A 1,205-article/1,206-topic fixture checks paging, retrieval and stale-file cleanup. The optional whole-body export uses a linear join and is never the default read path.
