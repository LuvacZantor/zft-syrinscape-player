# Current status

**Repository:** LuvacZantor/zft-syrinscape-player  
**Checkpoint date:** 2026-12-19 (Eastern)  
**Active development:** [develop-v14](https://github.com/LuvacZantor/zft-syrinscape-player/tree/develop-v14), initial source checkpoint. The GitHub branch head identifies the source-changing checkpoint; parent is main initial commit ce78031399b67ab0112c1ff52a821287a68daccd. No stable module exists on main.  
**Version:** 14.0.0-dev.1; target Foundry Core 14.371, system-agnostic (owner lab D&D5e 6.1.2).  
**Evidence:** 8 offline regressions passed; 50 files in the exact delivered ZIP verified. Owner confirmed the new sidebar Syrinscape volume slider works after disabling the old fork. Playback, native-volume independence across all clients, multi-GM authority, reconnect, cache refresh, settings/playlist/macro migration and regression cases remain pending. See [test record](docs/validation/2026-12-19-dev1-checkpoint.md).

## Source provenance and preservation

- [Original owner-supplied fork archive](archive/original/zantors-forked-syrinscape-control%281%29.zip) SHA-256 `5c54006380494f0b1d420d625847bcf18f1e2479a2756ea6f7e98efcc0c3bb41`. Historical V13.348 minimum, manifest version AUTOMATIC. Preserve unchanged.
- Upstream release tag 1.1.0 (commit 7d3150d) supplied the V14 filter-element and style changes. Both JS bundles and maps match the original and upstream exactly.
- [Exact delivered dev.1 ZIP](archive/builds/zft-syrinscape-player-v14.0.0-dev.1.zip), SHA-256 `11b0366ed397cee0f843bb532aef620a9af25fdc5e5334e00610fd6e66c3dea9`. This is a manual-install candidate, not a release. Runtime and tests match the validated package; source-only checkpoint documentation and the build exclusion rule were updated afterward.

## Next

Continue V14 live testing from [development handoff](docs/DEVELOPMENT_HANDOFF.md). No V13 migration, main promotion, tag or release. A separate GM audio monitor/manager has been discussed for future design; it is not implemented in Syrinscape Player and does not alter this player's purpose.
