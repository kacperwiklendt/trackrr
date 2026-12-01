# Trackrr 6 — design research and implementation

Research reviewed 30 November–1 December 2026. This is a ranking of usefulness **for Trackrr**, not an objective ranking of the most beautiful interfaces ever. Official product writing and award announcements are evidence; the adaptation choices below are our design judgment.

## Ranked reference set

| Fit | Reference | What matters here | Trackrr implementation |
| --- | --- | --- | --- |
| 1 | Linear | Clear hierarchy, subdued navigation, consistent action placement | Quiet desktop rail, contextual top bar, single semantic palette, restrained borders |
| 2 | Apple HIG | Brief purposeful feedback, optional movement, familiar controls | Native dialogs, focus indicators, 220ms view fades, 280ms completion feedback, reduced-motion support |
| 3 | Things | Award-winning task-management reference, restrained presentation | A focused daily queue, progressive disclosure of planning settings, clear empty state |
| 4 | Arc | One command bar for navigation and actions | Search live tasks and goals, jump between views, open templates/settings; Ctrl/Command K and keyboard navigation |
| 5 | Revolut | Readable home summaries and frequently used actions nearby | Daily progress dial, focus timer, goal spotlight, one-tap theme switch |
| 6 | Stripe | A systematic approach to legible, expressive colors | Shared light/dark tokens, controlled iris accent, restrained gradient on a single summary card |
| 7 | Moonlitt / Tide Guide | 2026 Apple Design Award examples of purposeful visual presentation | Keep the progress visualization in a dedicated view, with readable details alongside the visual |

Linear's March 2026 article describes calmer navigation, compact tabs, quieter icons and softer separation. Apple recommends that animation explain feedback and remain brief, optional and interruptible. Arc documents commands that navigate and perform actions. Revolut's official October 2023 redesign describes simpler overview screens and personalization. Stripe explains a contrast-driven color system. These sources justify the interaction principles; they do not prove which proprietary libraries each brand uses.

Things received Apple Design Awards in 2009 and 2017. Apple's 2026 list names Moonlitt for Interaction and Tide Guide for Visuals and Graphics. These are category awards, not a universal product ranking. Awwwards annual pages could not be retrieved reliably during this session; secondary lists naming Lando Norris and Messenger were not promoted to verified results.

## Implemented system

- Graphite dark theme and cool white light theme, one shared component stylesheet.
- Public Sans, locally hosted under the included OFL license. No proprietary brand fonts or assets copied.
- Original inline SVG icons with consistent stroke weight.
- Desktop sidebar and mobile bottom navigation; mobile safe-area padding.
- Daily workspace split into task queue and contextual progress/focus cards.
- Native modal command search with a combobox, selectable results, live result count and Escape dismissal.
- `/` opens search, `N` opens a new item, Ctrl/Command K toggles search. Shortcuts do not intercept typing or operate behind an open editor.
- CSS Grid and Flexbox for layout. CSS transitions for hover/press and progress. Web Animations API for view entrance and completion feedback; native dialogs for focus containment.
- The 2D/3D progress map remains lazy-loaded SVG projection. It is not a neural model or a WebGL scene. It illustrates existing relationships and measurements rather than inventing causal links.
- No continuous decorative animation, scroll interception, cursor replacement, artificial loaders or extra runtime dependencies.

## Verification boundaries

Run `npm test` and `npm run build`. Tests cover existing planning/state/API rules plus command search, archive exclusion, escaped user-entered names and navigation dispatch. The state harness is not a full browser. The initial transfer budget counts gzipped text and raw font/image bytes; it is not a Lighthouse score. Browser checks and known limits are recorded in the README.

## Primary sources

- [Linear: A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh)
- [Apple Human Interface Guidelines: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [Arc: Command Bar actions](https://start.arc.net/command-bar-actions)
- [Revolut 10](https://www.revolut.com/blog/post/revolut-10/)
- [Stripe: Designing accessible color systems](https://stripe.com/blog/accessible-color-systems)
- [Things: Back From WWDC](https://culturedcode.com/things/blog/2017/06/back-from-wwdc/)
- [Apple Design Awards 2026](https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/)
- [Apple Design Awards 2025](https://www.apple.com/newsroom/2025/06/apple-unveils-winners-and-finalists-of-the-2025-apple-design-awards/)
