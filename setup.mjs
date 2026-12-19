import SyrinscapeBrowser from "./scripts/browser.mjs";
import SyrinscapeFilterModel from "./scripts/browser-filter-model.mjs";
import SyrinscapeSettingsHandler, { migrateLegacySettings, readLegacySetting } from "./scripts/settings.mjs";
import SyrinscapeStorage from "./scripts/storage.mjs";
import SoundManager from "./scripts/sound-manager.mjs";
import registerSyrinscapePlaylistSound from "./scripts/playlist-sound.mjs";
import { moduleId } from "./scripts/constants.mjs";
import * as hooks from "./scripts/hooks.mjs";
import * as utils from "./scripts/api.mjs";
import * as fields from "./scripts/fields.mjs";

if (!window.customElements.get(fields.HTMLStringTagsListElement.tagName)) {
  window.customElements.define(fields.HTMLStringTagsListElement.tagName, fields.HTMLStringTagsListElement);
}

globalThis.syrinscapeControl = {
  applications: {
    SyrinscapeBrowser,
  },
  data: {
    fields,
    SyrinscapeFilterModel,
    SyrinscapeStorage,
  },
  sound: new SoundManager(),
  /** @type {SyrinscapeStorage} */
  storage: null,
  playerActive: false,
  utils: utils,
};

/* -------------------------------------------------- */

CONFIG.ui.syrinscapeBrowser = SyrinscapeBrowser;
globalThis.zftSyrinscapePlayer = globalThis.syrinscapeControl;

/* -------------------------------------------------- */

Hooks.once("init", () => {
  SyrinscapeSettingsHandler.registerSettings();

  registerSyrinscapePlaylistSound();
});

/* -------------------------------------------------- */

Hooks.once("i18nInit", () => {
  hooks.localizeDataModels();
});

/* -------------------------------------------------- */

Hooks.once("ready", async () => {
  try {
    await migrateLegacySettings();
    const stored = game.settings.storage.get("world")?.getItem(`${moduleId}.authToken`);
    const token = stored == null ? (readLegacySetting("world", "authToken") ?? game.settings.get(moduleId, "authToken")) : game.settings.get(moduleId, "authToken");
    if (!token) {
      if (game.user.isGM) ui.notifications.warn("SYRINSCAPE.Errors.Auth", { localize: true });
      return;
    }
    await game.audio.unlock;
    const socket = syrinscape.player.socketSystem;
    socket.onStateChange.addListener(state => {
      if (state === "Active") {
        syrinscapeControl.playerActive = true;
        syrinscape.player.audioSystem.setLocalVolume(game.settings.get(moduleId, "localVolume"));
        console.debug("[ZFT] Syrinscape connection active.");
      }
      else if (state === "Error" || state === "Idle") {
        syrinscapeControl.playerActive = false;
        if (state === "Error") console.warn("[ZFT] Syrinscape connection interrupted; vendor reconnect enabled.");
      }
    });
    await syrinscape.player.init({
      initialConfig: { token, localVolume: game.settings.get(moduleId, "localVolume") },
      async configure() {
        syrinscape.config.audioContext = game.audio.environment;
        await syrinscape.config.sync();
        if (game.user.isActiveGM) {
          if (syrinscape.config.sessionId) await game.settings.set(moduleId, "sessionId", syrinscape.config.sessionId);
        } else {
          const sessionId = game.settings.get(moduleId, "sessionId");
          if (sessionId) syrinscape.config.sessionId = sessionId;
          await syrinscape.config.sync();
        }
      },
      onActive() {
        syrinscapeControl.playerActive = true;
        syrinscape.player.audioSystem.setLocalVolume(game.settings.get(moduleId, "localVolume"));
        if (game.user.isActiveGM) void syrinscapeControl.storage.initializeSoundData();
      },
      onInactive() { console.debug("[ZFT] Syrinscape player awaiting audio activation."); }
    });
  } catch {
    console.warn("[ZFT] Syrinscape startup failed.");
    if (game.user.isGM) ui.notifications.warn("ZFT Syrinscape Player: connection failed; check token and reload.");
  }
});

/* -------------------------------------------------- */

Hooks.on("getSceneControlButtons", (controls) => {
  // players do not have access to the sounds layer
  if (controls.sounds) {
    controls.sounds.tools.syrinscapePlayer = {
      name: "syrinscapePlayer",
      order: 4,
      title: "SYRINSCAPE.SceneControls.PlayerTitle",
      icon: "fa-solid fa-tree-palm",
      button: true,
      visible: game.user.isGM,
      onChange: () => {
        syrinscape.integration.launchAsGameMaster();
      },
    };
  }
});

/* -------------------------------------------------- */

// Prevent creating ambient sounds from the Syrinscape Browser
Hooks.on("dropCanvasData", hooks.dropCanvasData);

/* -------------------------------------------------- */

// Create syrinscape macros on hotbar drops.
Hooks.on("hotbarDrop", hooks.hotbarDrop);

/* -------------------------------------------------- */
/*   App rendering hooks                              */
/* -------------------------------------------------- */

Hooks.on("renderPlaylistSoundConfig", hooks.renderPlaylistSoundConfig);

/* -------------------------------------------------- */

// Hooks.on("renderAmbientSoundConfig", hooks.renderAmbientSoundConfig);

/* -------------------------------------------------- */

Hooks.on("renderPlaylistDirectory", hooks.renderPlaylistDirectory);
