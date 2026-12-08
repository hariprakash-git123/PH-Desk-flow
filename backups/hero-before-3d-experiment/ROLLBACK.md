# Hero backup — before the 3D laptop experiment

Created: 2026-12-08 (before any experiment change). The website folder is not a Git repository, so this file
backup is the restore point. Do not delete this folder.

## Files backed up (paths relative to the website root)
- src/pages/marketing/Home.tsx            — homepage; the `Hero` section renders `<HeroDashboardPreview />`
- src/components/marketing/ProductUI.tsx  — defines `HeroDashboardPreview` (the original right-side visual)
- src/styles/index.css                    — `glass-panel` styling used by the original visual

SHA-256 of each original is in MANIFEST.sha256.

## What the experiment changes
- MODIFIED: src/pages/marketing/Home.tsx (hero visual import + one render line only)
- ADDED:    src/components/marketing/HeroLaptop3D.tsx (new file)
- ProductUI.tsx and index.css are NOT modified by the experiment.

## Rollback (from the website root, in Git Bash)
1. Restore the original homepage file:
     cp -p backups/hero-before-3d-experiment/src/pages/marketing/Home.tsx src/pages/marketing/Home.tsx
2. Remove the experiment component (it is no longer imported after step 1):
     rm src/components/marketing/HeroLaptop3D.tsx
3. Verify the restored file is byte-identical to the original:
     (cd backups/hero-before-3d-experiment && sha256sum src/pages/marketing/Home.tsx) \
       | diff - <(sha256sum src/pages/marketing/Home.tsx) && echo RESTORED
4. Run: npm run typecheck && npm test && npm run build

Only restore ProductUI.tsx or index.css if they were changed after this backup AND you want those changes undone;
restoring them would also discard any later unrelated edits in those files. Check first with:
     sha256sum -c backups/hero-before-3d-experiment/MANIFEST.sha256
(run from the website root; "OK" means the live file still equals the original).
