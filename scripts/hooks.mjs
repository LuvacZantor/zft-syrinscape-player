import { flagScope, moduleId, soundTypes, readFlag, readDropFlags } from "./constants.mjs";

/**
 * A hook event that fires when some useful data is dropped onto the Canvas.
 * @event dropCanvasData
 * @category Canvas
 * @param {import("@client/canvas/board.mjs").default} canvas The Canvas.
 * @param {object} data   The data that has been dropped onto the Canvas.
 */
export function dropCanvasData(canvas, data) {
  if (readDropFlags(data).soundId) return false;
}

/* -------------------------------------------------- */

/**
 * Add Syrinscape-specific inputs to the PlaylistSoundConfig app.
 * @param {InstanceType<foundry["applications"]["sheets"]["PlaylistSoundConfig"]>} app
 * @param {HTMLElement} html
 * @param {object} context
 * @param {object} options
 */
export function renderPlaylistSoundConfig(app, html, context, options) {
  /** @type {PlaylistSound} */
  const sound = app.document;

  const fields = foundry.applications.fields;

  const soundTypeInput = fields.createSelectInput({
    name: flagScope + "soundType",
    value: readFlag(sound, "soundType"),
    options: soundTypes,
    classes: ["slim"],
    localize: true,
  });

  const soundTypeGroup = fields.createFormGroup({
    input: soundTypeInput,
    label: "SYRINSCAPE.SoundConfig.SoundTypeLabel",
    localize: true,
  });

  const soundIdInput = fields.createTextInput({
    name: flagScope + "soundId",
    value: readFlag(sound, "soundId"),
  });

  const soundIdGroup = fields.createFormGroup({
    input: soundIdInput,
    label: "SYRINSCAPE.SoundConfig.SoundIdLabel",
    hint: "SYRINSCAPE.SoundConfig.SoundIdHint",
    localize: true,
  });

  const syrinscape = document.createElement("fieldset");
  // Not localizing company name
  syrinscape.insertAdjacentHTML("afterbegin", "<legend>Syrinscape</legend>");
  syrinscape.append(soundTypeGroup, soundIdGroup);

  const root = html?.querySelector ? html : html?.[0];
  const anchor = root?.querySelector(".form-group:nth-child(2)");
  if (root && !root.querySelector(".zft-syrinscape-sound-config")) {
    syrinscape.classList.add("zft-syrinscape-sound-config");
    if (anchor) anchor.after(syrinscape);
    else (root.querySelector("form") ?? root).append(syrinscape);
  }
}

/* -------------------------------------------------- */

/**
 * Add Syrinscape-specific inputs to the AmbientSoundConfig app.
 * @param {InstanceType<foundry["applications"]["sheets"]["AmbientSoundConfig"]>} app
 * @param {HTMLElement} html
 * @param {object} context
 * @param {object} options
 * @remarks Not called in Setup due to limitations in the Syrinscape API with per-player per-sound controls. See #7 for details.
 */
export function renderAmbientSoundConfig(app, html, context, options) {
  /** @type {AmbientSoundDocument} */
  const sound = app.document;

  const fields = foundry.applications.fields;

  const soundTypeInput = fields.createSelectInput({
    name: flagScope + "soundType",
    value: readFlag(sound, "soundType"),
    options: soundTypes,
    localize: true,
  });

  const soundTypeGroup = fields.createFormGroup({
    input: soundTypeInput,
    label: "SYRINSCAPE.SoundConfig.SoundTypeLabel",
    localize: true,
  });

  const soundIdInput = fields.createTextInput({
    name: flagScope + "soundId",
    value: readFlag(sound, "soundId"),
  });

  const soundIdGroup = fields.createFormGroup({
    input: soundIdInput,
    label: "SYRINSCAPE.SoundConfig.SoundIdLabel",
    hint: "SYRINSCAPE.SoundConfig.SoundIdHint",
    localize: true,
  });

  const syrinscape = document.createElement("fieldset");
  // Not localizing company name
  syrinscape.insertAdjacentHTML("afterbegin", "<legend>Syrinscape</legend>");
  syrinscape.append(soundTypeGroup, soundIdGroup);

  html.querySelector("fieldset").after(syrinscape);
}

/* -------------------------------------------------- */

/** @import PlaylistDirectory from "@client/applications/sidebar/tabs/playlist-directory.mjs" */

/**
 * Add a button for GMs to open the Syrinscape browser.
 * @param {PlaylistDirectory} directory The playlist directory.
 * @param {HTMLElement} element         The application element.
 * @param {object} context              Context used to render the directory.
 * @param {object} options              Render Options.
 */
export function renderPlaylistDirectory(directory, element) {
  const root = element?.querySelector ? element : element?.[0];
  if (!root) return;
  const header = root.querySelector(".header-actions");
  if (game.user.isGM && header && !header.querySelector("[data-action=syrinscapeBrowser]")) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = "syrinscapeBrowser";
    button.innerHTML = '<i class="fa-solid fa-file-audio" inert></i> <span>Open Syrinscape Browser</span>';
    button.style.flex = "0 0 100%";
    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      ui.syrinscapeBrowser.render({ force: true });
    });
    header.append(button);
  }
  if (root.querySelector(".zft-syrinscape-volume")) return;
  const wrapper = document.createElement("div");
  wrapper.className = "zft-syrinscape-volume";
  const label = document.createElement("label");
  label.textContent = game.i18n.localize("SYRINSCAPE.SETTINGS.LocalVolume.name");
  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = "0";
  slider.max = "1";
  slider.step = "0.05";
  slider.value = String(game.settings.get(moduleId, "localVolume"));
  slider.setAttribute("aria-label", label.textContent);
  const value = document.createElement("span");
  value.textContent = Math.round(Number(slider.value)*100) + "%";
  const row = document.createElement("div");
  row.className = "zft-syrinscape-volume-row";
  row.append(slider, value);
  wrapper.append(label, row);
  const nativeVolume = root.querySelector(".global-volume, .volume-controls, .global-volume-controls");
  if (nativeVolume) nativeVolume.after(wrapper);
  else if (header) header.after(wrapper);
  else root.prepend(wrapper);
  slider.addEventListener("input", () => {
    const volume = Number(slider.value);
    value.textContent = Math.round(volume*100) + "%";
    if (globalThis.syrinscapeControl?.playerActive) syrinscape.player.audioSystem.setLocalVolume(volume);
  });
  slider.addEventListener("change", () => {
    game.settings.set(moduleId, "localVolume", Number(slider.value)).catch(() => {
      ui.notifications.warn("ZFT Syrinscape Player: could not save local volume.");
    });
  });
}

/* -------------------------------------------------- */

/**
 * Localize the browser filter data model.
 */
export function localizeDataModels() {
  foundry.helpers.Localization.localizeDataModel(syrinscapeControl.data.SyrinscapeFilterModel);
}

/* -------------------------------------------------- */

/**
 * Prevent regular hotbar macro creation when dropping a syrinscape sound onto the hotbar.
 * @param {Hotbar} hotbar   The hotbar application.
 * @param {object} drop     The drop data.
 * @param {string} slot     The slot number.
 */
export function hotbarDrop(hotbar, drop, slot) {
  const { soundType, soundId } = readDropFlags(drop);
  if (soundType && soundId) {
    void _createHotbarMacro(hotbar, drop, slot).catch(() => ui.notifications.warn("ZFT Syrinscape Player: macro creation failed."));
    return false;
  }
}

/* -------------------------------------------------- */

/**
 * Create and assign a Syrinscape hotbar macro.
 * @param {Hotbar} hotbar   The hotbar application.
 * @param {object} drop     The drop data.
 * @param {string} slot     The slot number.
 */
async function _createHotbarMacro(hotbar, drop, slot) {
  const { soundType, soundId } = readDropFlags(drop);

  const macro = await syrinscapeControl.utils.createHotbarMacro(
    drop.data.name,
    soundType,
    soundId,
  );
  if (macro) await game.user.assignHotbarMacro(macro, slot);
}
