# ZFT Syrinscape Player

**Development version:** 14.0.0-dev.1 | **Target:** Foundry V14.364+ (V14 only; live acceptance partial)

An in-Foundry Syrinscape audio player: play soundscapes, moods, and one-shots through the embedded player with independent local volume. The pre-existing sound library, native playlists, hotbar macros and launch shortcut remain available. This is a system-agnostic module; no D&D5e or ZFT Tools dependency.

## Getting started

1. On a disposable V14 test world, disable both predecessor modules before enabling this candidate. Do not install or enable it on the V13 production world.
2. Extract the complete manual-install archive into Foundry's `Data/modules/` directory, restart Foundry if needed, and enable ZFT Syrinscape Player.
3. In module settings, confirm your Syrinscape account token is populated (or enter it for a fresh world). Never post the token in bug reports.
4. In Playlists, use the **Syrinscape Volume** control to set client-local volume; use **Open Syrinscape Browser** as GM to select sounds or refresh the library.
5. Connect a second client and verify it hears playback once, but can use its own independent Syrinscape volume.

## Existing content

Existing flags under either old namespace remain readable. New data uses `zft-syrinscape-player`. Existing macros calling `syrinscapeControl.utils` remain supported through the legacy global alias. Previously saved world and client settings are copied only where no new value exists; old settings and documents are not deleted or rewritten. Session IDs are negotiated rather than copied. Do not enable both predecessor and successor together.

The owner confirmed the new Syrinscape sidebar volume control after disabling the predecessor. Other live checks remain open.

See [PROJECT_STATUS.md](PROJECT_STATUS.md) and [development handoff](docs/DEVELOPMENT_HANDOFF.md) for provenance and live tests.

Adapted from the MIT-licensed [MetaMorphic Digital Syrinscape Controller](https://github.com/MetaMorphic-Digital/syrinscape-control/tree/1.1.0) and the owner's V13 fork. Original vendor bundles stay unchanged. See LICENSE.
