---
name: holastay-ui-ux
description: Use for HolaStay UI design, React/Tailwind implementation, Vietnamese copy, accessibility, responsive layout, map UX and browser reviews for Guest, Landlord and Admin.
---

# HolaStay UI review and implementation

Adapted from [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max/tree/4904191fb2b6a56c90d6b8cd10c50462a578dd29) under the included MIT license. The offline search core and eight CSVs come from that revision. The wrapper and workflow are project-specific.

## Start with the journey

1. Identify the role, first action, backend truth, failure state and next screen. Reproduce the flow in the browser before changing an existing interaction.
2. Read frontend/src/index.css, the relevant page, its shared components and DTOs. Use the existing React/Vite, Tailwind and Lucide stack.
3. Look up the specific interaction using English keywords. Run from repository root. Python 3 uses only the standard library.

```sh
python -B -X utf8 .agents/skills/holastay-ui-ux/scripts/search.py "focus keyboard touch" --domain ux
python -B -X utf8 .agents/skills/holastay-ui-ux/scripts/search.py "real estate marketplace" --domain product
python -B -X utf8 .agents/skills/holastay-ui-ux/scripts/search.py "state rendering" --stack react
python -B -X utf8 .agents/skills/holastay-ui-ux/scripts/search.py "responsive grid" --stack html-tailwind
```

Domains include ux, web, landing, product, react (performance) and gsap (motion). Select only relevant recommendations. Treat dataset examples as reference material. Keep third-party scripts, CSVs and research out of the browser bundle. No animation package is required.

## Design decisions

- Reuse the cream canvas, espresso text, terracotta primary controls and olive accents from @theme. Use a single prominent task per section, 4px spacing increments, 16px input text and generous Vietnamese line height. Check contrast against actual photos, including bright ones.
- Start at 375px. Make frequent controls at least 44px tall where practical. Preserve keyboard focus, visible labels, logical tab order and reduced motion. Use text with status colors and accessible names for icon controls.
- Guest search should survive the back button and links. Show rent, availability, image count and location before secondary details. Preserve filters between map and results. Group rooms with matching coordinates. Provide a non-map alternative.
- Never infer current availability, inspection, tenancy, a precise address or fees. Show unknown values clearly. Only offer actions supported by the record and server permissions.
- Landlord screens should explain what needs editing and the next moderation step. Admin queues should surface pending actions, ownership and consequences. Confirm destructive actions, prevent duplicate submissions and preserve valid input on error.
- Test loading, empty, partial, long-title, offline and retry states. Announce results once. Show inline validation next to fields and report success only after the API confirms it.

## Acceptance

Run frontend format:check, lint, typecheck, build and test:e2e via npm. For map changes also run node e2e/catalog.mjs and node e2e/places.mjs from frontend. Exercise changed interactions by keyboard and pointer. Check 375, 390, 768, 1280 and 1440px for overflow, sticky header overlap, clipped content and console errors. Use holastay_test for writes. Record concrete results and limitations in docs/PROGRESS.md.
