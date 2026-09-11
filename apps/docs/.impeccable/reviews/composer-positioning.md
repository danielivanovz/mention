# Composer positioning — 0.2.1

Verified locally on 12 September 2026 against the release working tree based on `ea9435ebc9f2a348ed0e71c81cc317c74bb87dcf`. This record covers the local artifact, not an npm publication or website deployment.

## Change

`Mention.Popover` accepts `anchorRef`, `placement`, and `matchAnchorWidth`. Caret anchoring remains the default. The AI composer anchors its document suggestions above the input group and matches its width. Floating UI retains collision handling and scroll/resize updates. Width matching overrides theme minimum widths so a narrow composer fits; turning it off restores consumer sizing. Runtime sizing changes update the middleware dependencies.

The shared composer source, API guide, Markdown exports, installation minimum, and PRODUCT/DESIGN records agree on the new behavior. Three sub-agents independently handled browser regressions, composer/documentation integration, and release review plus clean-consumer validation; library integration remained serial.

## Verification

- Library/example/docs type checks and the production docs build passed.
- All 99 unit/property tests and 21 browser caret geometry checks passed.
- Final complete Chromium, Firefox, and WebKit suite: 209 passed, 7 existing skips, 0 failed. Six new positioning tests cover portal and inline anchors, resize, narrow viewports, collision flipping, selection/focus/page scroll, runtime width toggles, replacement anchors, and null fallback.
- Bundle size: 12.56 kB gzip, below the 14 kB limit. Scoped Biome and `git diff --check` passed.
- Pinned shadcn 4.21.0 registry validation passed. A fresh React 19/Tailwind 4 consumer installed all 11 registry files; strict TypeScript and Vite production builds passed. Because 0.2.1 was unpublished, only the temporary registry's Mention dependency was replaced with the packed local tarball. The installed artifact includes the final middleware fix; tarball SHA1: `2e25994a1fddd917705d6a75788c036d88148e95`. No `@shadcn/helpers` dependency was installed. This proves the local artifact, not public installation.
- Production docs UI checks passed at 1440, 390, and 320 CSS pixels in light and dark themes. Popover width matched input-group width exactly (569.75, 269, and 199 pixels); the panel stayed above the group and within the viewport. Keyboard navigation preserved focus and page scroll, with no page errors.
- Landing checks passed at 1440 and 390 pixels; suggestions remained above the group, matched its width, and stayed within the viewport. Scoped axe checks reported zero violations for the composer on landing and docs at both widths.
- Copied composer source and the Markdown export matched the full executable source exactly. Desktop light, mobile dark, and landing mobile captures were visually inspected.

Temporary evidence: `/tmp/mention-composer-{1440,390,320}-{light,dark}.png`, `/tmp/mention-landing-{1440,390}-axe.png`, and `/private/tmp/mention-021-consumer`. Production preview was stopped after verification. Screen-reader and real OS IME checks were not performed.

## Release boundary

Changesets prepared package 0.2.1 and its private docs dependent version. Publishing is configured through GitHub Actions on main; local npm authentication returned E401. A main push also triggers Vercel, so website deployment authorization is required before that push. The pre-existing untracked `apps/docs/vercel.json` is excluded from this release.
