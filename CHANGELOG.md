# Changelog

## 14.0.0-dev.1 (development checkpoint)
- Rebrand the in-Foundry player without changing underlying vendor libraries.
- Incorporate upstream V14 filter element and stylesheet updates.
- Correct runtime namespace, preserve legacy settings, flags and macro API.
- Restrict outgoing playback actions to active GM; clients retain independent volume.
- Restore GM browser entry alongside the local slider; improve state reconciliation, library refresh, and startup/error handling.
- Owner confirmed sidebar volume works after disabling the original fork; no code change was necessary. Full live audio, reconnect and simultaneous GM/client behavior remain pending.
