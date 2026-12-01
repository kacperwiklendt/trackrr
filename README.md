# Trackrr

**[Open the live demo](https://kacperwiklendt.github.io/trackrr/)** · [Build and deployment](https://github.com/kacperwiklendt/trackrr/actions/workflows/pages.yml)

A calm, touch-first weekly planner and goal tracker. Built with vanilla JavaScript, CSS and browser APIs, with no frontend runtime dependencies.

> This repository includes a working **GitHub Pages portfolio edition**. It runs without sign-in and keeps each visitor's data in their own browser. The separately hosted private edition adds authenticated cloud backup. GitHub Pages does not run that backend.

## Trackrr 7 — mobile behavior and iOS groundwork

- One scrolling workspace; all dialogs lock the background and contain their own scroll. Closing a dialog restores the workspace position.
- Mobile text selection/callouts and visible scrollbars are suppressed outside editable fields. The viewport and touch handling request fixed-scale app interaction; browser accessibility policies may still override page zoom restrictions.
- Right-edge swipe opens Settings; a rightward swipe inside the drawer closes it. Vertical movement remains scrolling. Pointer focus no longer leaves the Settings button highlighted.
- Iris, Classic, Forest, Midnight and Ember art directions, each with a matching icon and light/dark/system appearance. Classic restores the previous color atmosphere and gradient workspace headers.
- Estimated task duration, daily capacity and focus-session length accept minutes or fractional hours. Stored estimates remain minutes and existing records are preserved.
- The decorative profile circle has been removed.
- [Native iOS project and release instructions](native/README.md): bundled offline assets, native exports/haptics and alternate app icons. This is not an App Store/TestFlight release; signing and device testing remain required.

## Trackrr 6 — a calmer workspace

- Redesigned desktop sidebar and mobile bottom navigation, with a unified light/dark palette and original SVG icons.
- Daily task queue alongside progress, a 25-minute focus session and a goal spotlight. Time budget and rest controls sit in an expandable panel.
- Command search across live tasks, goals and views: **Ctrl/Command K**, **/**, arrow keys and Enter. **N** creates an item outside text fields and dialogs.
- Brief view/dialog transitions and completion feedback respect reduced-motion preferences.
- [Design research, ranked references and implementation choices](docs/DESIGN.md).

### Connected planning

- Separate tasks, habits, projects and measurable outcomes. Parent links, supporting goals and task dependencies connect the plan; relationships cannot form cycles.
- My day includes overdue tasks, the next three unblocked priorities, a time budget, quick capture, numeric increments, postponing and a 25-minute focus timer.
- Habits support minimum, maximum and range targets, selected weekdays, monthly recurrence, flexible weekly counts, pauses and archiving.
- Goal measurements stay separate from activity counts. Projects aggregate tasks/subprojects. Historical entries retain their original target; rest days are consistently excluded unless work was completed.
- Growth map offers 2D and interactive 3D projection, local neighborhoods, relationship labels, a date filter for measurements, keyboard controls and a matching accessible list. It loads on demand and runs no continuous animation. The date filter changes measurements, not historical relationship structure.
- Weekly reflection, portfolio/learning/movement starters, compressed photos, one-step undo and up to seven daily recovery snapshots in IndexedDB.
- Primary saves remain atomic localStorage writes. Failed writes roll back to the last saved state and show an error; stale tabs cannot silently overwrite a newer local record. Recovery snapshots stay on this device. Export JSON for an independent backup.
- Existing version-3 backups migrate without deleting records. New interface copy is Polish/English; existing additional languages remain available, with English fallback for new features.

### Verification and limits

Run `npm test` and `npm run build`. Regression coverage includes history preservation, rest/weekly quotas, range/maximum targets, custom/monthly recurrence, paused/archived records, descending outcomes, relationship cycles, migration, quota failures, stale-tab conflicts and application boot/rendering. The state integration harness is not a real browser or accessibility audit. Desktop Chromium smoke testing on 30 November 2026 confirmed adding and undoing a linked template, 2D/3D map navigation and rotation, opening goal details, creating an at-most numeric habit, logging zero, and retaining the completion after reload. Temporary test records were removed. On 1 December 2026, the redesigned interface was checked in desktop Chromium: command search opened an existing item, Ctrl+K navigated to Calendar, templates and goal cards rendered, the 3D map rotated, light/dark themes switched, quick capture and completion worked, undo restored prior records, and reload retained the restored data. Browser zoom at 200% and 400% triggered the narrow layout; the daily workspace had no horizontal overflow at 337 CSS pixels. A mobile search-button accessible label was corrected after this check. Physical-device, screen-reader and offline-upgrade coverage remains pending.

The initial asset budget is approximately **176 KiB** (gzipped text plus raw font/icon); the graph module has a separate 30 kB gzip ceiling. These are size measurements, not Lighthouse or device-performance scores. Published script/style URLs carry a release version; online service-worker requests bypass the HTTP cache, while an atomic app-shell cache supports offline fallback.

This release continues the browser-local GitHub Pages edition. Cross-device sync, background push, native widgets and health integrations are not enabled. The focus timer is a foreground aid; it does not promise closed-app notifications. Calendar reminders are downloadable ICS files. Automatic snapshots depend on IndexedDB availability and do not survive clearing browser data.

## Experience

- Four calendar layouts: day, weekly agenda, week board and month.
- Quick task capture: name, optional date and time; advanced fields progressively disclosed.
- Different workspaces for Calendar, My day, Goals and Progress.
- Settings drawer, light/dark/system themes, seven UI languages.
- Checkbox, numeric and percentage goals; daily, weekday, alternate-day and weekly-count schedules.
- Milestones, notes, progress photos, 8-week charts, 12-week consistency heatmap and rest days.
- Local persistence and offline app shell after the first successful online load.
- CSV export, JSON backup/restore and calendar reminder export.
- Optional synthesised tap sounds and feature-detected vibration.
- Keyboard controls, native form semantics, focus outlines and reduced-motion support.

## Run locally

Requires Node.js 22 or newer. No npm install is needed.

```sh
npm test
npm run build
npm run dev
```

Open the address printed by the development server (normally `http://localhost:4173`). `npm run build` produces `pages/`, which can be hosted as static files under a domain root or repository subpath.

## Publish on GitHub Pages

1. Create an empty **public** GitHub repository named `trackrr` (do not initialise it with another README).
2. Extract this project, open a terminal inside it, and run:

```sh
git init
git add .
git commit -m "Build Trackrr planner and portfolio demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/trackrr.git
git push -u origin main
```

3. In the repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. Open **Actions → Test and publish Trackrr → Run workflow** if the first push ran before Pages was enabled.
5. The successful deployment exposes the real demo URL. Put it in the repository's **About → Website**, pin the repository on your profile and link it in your CV.

The supplied workflow tests the model and backend contract, checks an asset-size budget, builds the static edition and deploys it. It does not require cloud credentials. See [GitHub's publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Architecture

| Layer | Responsibility |
| --- | --- |
| `public/model.js` | Date arithmetic, recurrence, completion, weekly aggregation, streaks and backup validation |
| `public/app.js` | Rendering, delegated events, capture/edit flows, local persistence and sync coordination |
| `public/features.js` | Connected goals, daily planning, weekly reviews and new feature copy |
| `public/design.js` | Interface primitives, command search, keyboard shortcuts and restrained feedback |
| `public/graph.js` | Lazy 2D/3D graph projection and accessible navigation |
| `public/vault.js` | Local daily recovery snapshots |
| `public/i18n.js` | Polish, English, Spanish, German, Simplified Chinese, Italian and French UI dictionaries |
| `public/style.css` | Responsive layouts, design themes, progressive disclosure and reduced-motion variants |
| `public/sw.js` | Versioned, same-origin app-shell cache; API requests are never cached |
| `worker/api.mjs` | Private hosted edition: user-scoped R2 state, optimistic concurrency and previous snapshot |
| `scripts/build-pages.mjs` | Static edition, relative service-worker URLs and explicit local-only mode |
| `.github/workflows/pages.yml` | Tests and automatic static deployment |

Local storage keys intentionally retain the former Goal TrackR namespace, so renaming the app does not erase existing data. The model migrates the old checkbox-only task collection. Default demo goals are created only for a new browser in the portfolio edition.

### Cloud backend boundary

The private hosted edition is deployed on an authenticated Sites gateway. The gateway supplies the trusted `oai-authenticated-user-id` header. The Worker isolates records by user ID, rejects cross-origin writes, uses R2 conditional ETags to detect concurrent writes and retains the previous snapshot. The client queues local changes offline and requires an explicit choice on conflicts.

**Do not deploy this Worker as a public standalone endpoint with caller-controlled identity headers.** A different host needs real server-side authentication, a verified identity adapter, an R2 binding named `BUCKET`, and deployment configuration. The GitHub Pages edition deliberately disables this API; uploading the repository does not create Google OAuth or cloud sync.

## Performance and verification

- Zero frontend framework/runtime packages; no third-party analytics, remote fonts or image requests.
- One local variable font. Hero backgrounds are CSS, not downloaded photographs.
- Synthesised feedback uses one lazily created audio context and short, disconnected oscillator nodes.
- Delegated interaction handling; monthly cells limit visible previews to three goals.
- CI enforces a 250,000-byte initial asset budget (gzipped HTML/CSS/JS plus raw font/icon). The current build measures approximately **176 KiB** by this method.
- Model tests exercise recurrence, weekly caps, rest-protected streaks, legacy completion and backup validation.
- Backend contract tests exercise missing identity, user isolation, malformed data, stale revision conflicts and previous-snapshot retention using an in-memory R2 substitute.

These checks are not a Lighthouse score or a physical-device benchmark. The deployed GitHub Pages edition was smoke-tested in desktop Chromium on 21 November 2026: the interface loaded, a goal was created and completed, its completion survived reload, and the test goal was removed. VoiceOver, Safari offline launch, sound, drag/drop and real-device haptics still need the checks below before claiming production-level device coverage.

## Manual release checklist

- [ ] iPhone Safari: create a task with only a name; expand details and save a recurring numeric goal.
- [ ] Switch among four calendar views; navigate months across December/January.
- [ ] Swipe between Calendar and My day; scroll the weekly board without changing workspace.
- [ ] Verify left drawer, Escape dismissal and keyboard focus return.
- [ ] Select interface text and confirm editable fields retain normal selection behavior.
- [ ] Verify all themes, language switching, reduced motion and 320px viewport.
- [ ] Check CSV/JSON export and restore with personal data excluded from the repository.
- [ ] Load once online, add to Home Screen, then test launch and edits in airplane mode.
- [ ] Test tap sound only after a gesture; vibration is best-effort and not guaranteed on iOS.
- [ ] Run Lighthouse on the deployed Pages URL and record the actual report, device preset and date.

## Scope and tradeoffs

Browser storage can be cleared and has a quota; export a backup periodically, especially when attaching photos. Portfolio data does not sync between devices. Native iOS widgets, background push and automatic geofencing are not implemented. Calendar reminders require importing the exported `.ics` file. The interface permits text selection and honors reduced-motion preferences.

## Portfolio presentation

Explain your own contribution and the assistance used honestly. A useful case study covers the user problem, progressive disclosure, offline/cloud boundaries, conflict handling, accessibility tradeoffs and measured performance. Be prepared to explain recurrence and ETag conflict tests rather than claim unmeasured "100/100" scores. Add your own screenshots, a short demo video and real device results after testing.

## Fonts and licensing

Public Sans is bundled under the SIL Open Font License; see `public/Public-Sans-OFL.txt`. Choose an appropriate license for your own application code before inviting reuse; no additional application license is implied by publishing the repository.
