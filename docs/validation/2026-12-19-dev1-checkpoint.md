# 2026-12-19 development checkpoint

**Module:** zft-syrinscape-player 14.0.0-dev.1  
**Target environment:** Owner's Foundry V14 lab (recorded target Core 14.371, D&D5e 6.1.2; exact active world, client role, and core build not separately captured with screenshot). System agnostic.
**Evidence:** Owner-reported and locally-validated, not full live acceptance.

| Test | Result | Evidence |
|---|---|---|
| Extracted manual ZIP integrity | PASS | 50 files, CRC valid, matching source checkpoint |
| Source regression | PASS | 8/8 Node tests, rerun 2026-12-19 |
| Imports and assets | PASS | 25 relative imports, template paths and four exact vendor files verified when built |
| Sidebar volume | PASS (owner-reported) | Duplicate controls initially appeared because the V13 fork was also enabled; after disabling it, owner confirmed new slider works. No runtime correction required. |
| Separate native volumes, per-client behavior | NOT TESTED | Verify independently with player client |
| Session playback and state synchronization | NOT TESTED | Multi-GM/multi-player and sound types |
| Legacy settings and macros/playlists | NOT TESTED | Existing V14 data only |
| Reconnect, refresh and library behavior | NOT TESTED | Live Syrinscape account and reconnect |
| GM audio manager | PROPOSED ONLY | Separate future scope; no implementation |

The exact tested ZIP and original fork are preserved under archive; source-only evidence/docs and the build exclusion rule were updated after packaging. Do not reissue the dev.1 binary with altered contents.
