import { moduleId, readFlag } from "./constants.mjs";

/** @import { SyrinCollection } from "./api.mjs" */

/**
 * @typedef {object} SoundsetData
 * @property {number} _id         Internal id of the sound set.
 * @property {string} name        Name used by elements.
 * @property {string} fullName    Human-readable label of the sound set.
 * @property {string} url         The url of the sound set.
 * @property {string} uuid        The uuid of the sound set.
 */

export default class SyrinscapeStorage {
  /**
   * Has sound data been initialized?
   * @type {boolean}
   */
  #initialized = false;

  /* -------------------------------------------------- */

  /**
   * Has sound data been initialized?
   * @type {boolean}
   */
  get initialized() {
    return this.#initialized;
  }

  /* -------------------------------------------------- */

  /**
   * Cached collection.
   * @type {SyrinCollection}
   */
  #collection = null;

  /* -------------------------------------------------- */

  /**
   * Perform initialization of sound data.
   * @param {boolean} [reset=false] Whether to re-download the bulk data and reset the available lists.
   * @returns {Promise<boolean|void>}   Whether initialization was successful.
   */
  #refreshPromise = null;
  async initializeSoundData(reset = false) {
    if (!game.ready || !game.user?.isActiveGM) return false;
    if (this.#refreshPromise) return this.#refreshPromise;
    if (!reset && !foundry.utils.isEmpty(game.settings.get(moduleId, "bulkData"))) {
      this.#initialized = true;
      return true;
    }
    if (!globalThis.syrinscape?.config?.token) return false;
    this.#refreshPromise = (async () => {
      try {
        const [rawData, soundsets] = await Promise.all([
          syrinscapeControl.sound.bulkData(), syrinscapeControl.sound.listSoundSets()
        ]);
        if (!Array.isArray(rawData) || !rawData.length || !Array.isArray(soundsets)) {
          throw new Error("Invalid library response");
        }
        const data = Object.fromEntries(rawData.filter(e => e?.id).map(e => [e.id, e]));
        if (!Object.keys(data).length) throw new Error("Empty library response");
        if (!game.user.isActiveGM) return false;
        await game.settings.set(moduleId, "soundsetInfo", soundsets);
        await game.settings.set(moduleId, "bulkData", data);
        this.#initialized = true;
        this.invalidateCache();
        ui.notifications.success("SYRINSCAPE.BulkDataRequest.Success", { localize: true });
        return true;
      } catch {
        ui.notifications.error("SYRINSCAPE.BROWSER.REFRESHDATA.error", { localize: true });
        return false;
      } finally {
        this.#refreshPromise = null;
      }
    })();
    return this.#refreshPromise;
  }

  invalidateCache() {
    this.#collection = null;
    this.#soundsets = null;
  }

  /* -------------------------------------------------- */

  /**
   * Stored collection.
   * @type {SyrinCollection}
   */
  get soundData() {
    if (this.#collection) return this.#collection;
    const data = game.settings.get(moduleId, "bulkData");

    const collection = new syrinscapeControl.utils.SyrinCollection();
    for (const [id, object] of Object.entries(data ?? {})) {
      collection.set(id, object);
    }
    return this.#collection = collection;
  }

  /* -------------------------------------------------- */

  /**
   * Loads up soundset data.
   * @param {boolean} [reset=false]   Whether to reload the list of soundsets.
   */
  async loadSoundSets(reset = false) {
    if (!game?.ready) {
      Hooks.once("ready", () => this.loadSoundSets(reset));
      return;
    }
    if (!game.user?.isActiveGM) return;

    if (this.#soundsets && !reset) {
      throw new Error("The soundsets have already been initialized!");
    }

    await syrinscape.config.sync();

    const SETTING = "soundsetInfo";

    let data = game.settings.get(moduleId, SETTING);
    if (foundry.utils.isEmpty(data) || reset) {
      data = await syrinscapeControl.sound.listSoundSets();
      await game.settings.set(moduleId, SETTING, data);

      this.#soundsets = null;
    }
  }

  /* -------------------------------------------------- */

  /**
   * Private collection.
   * @type {foundry.utils.Collection<number, SoundsetData> | null}
   */
  #soundsets = null;

  /* -------------------------------------------------- */

  /**
   * A reference to the soundsets information.
   * @type {foundry.utils.Collection<number, SoundsetData>}
   */
  get soundSets() {
    if (this.#soundsets) return this.#soundsets;
    const data = game.settings.get(moduleId, "soundsetInfo");
    const collection = new foundry.utils.Collection();
    for (const soundset of data) {
      collection.set(soundset.id, {
        _id: soundset.id,
        name: soundset.name,
        fullName: soundset.full_name,
        url: soundset.url,
        uuid: soundset.uuid,
      });
    }
    return this.#soundsets = collection;
  }

  /* -------------------------------------------------- */
  /*   Tracked playing sounds                           */
  /* -------------------------------------------------- */

  /**
   * All playing sounds.
   * @type {Map<number, object>}
   */
  #elements = new Set();
  #samples = new Set();
  #mood = null;
  _addPlaying(type, details) {
    const id = Number(details?.elementId);
    if (!Number.isInteger(id) || id <= 0) return;
    if (type === "mood") this.#mood = id;
    else (type === "sample" ? this.#samples : this.#elements).add(id);
    this._syncPlayIcons();
  }
  _removePlaying(type, details) {
    if (details === "ALL") {
      this.#elements.clear();
      this.#samples.clear();
      this.#mood = null;
    } else {
      const id = Number(details?.elementId);
      if (type === "mood") {
        if (!id || this.#mood === id) this.#mood = null;
      } else if (type === "element") {
        this.#elements.delete(id);
        this.#samples.delete(id);
      } else {
        this.#samples.delete(id);
        // Do not stop a normal repeating element just because a sample ended.
        if (game.user.isActiveGM && this.soundData?.get(`e:${id}`)?.sub_type === "oneshot") {
          for (const list of game.playlists) {
            const matches = list.sounds.filter(s => s.playing && readFlag(s, "soundType") === "element" && Number(readFlag(s, "soundId")) === id);
            if (matches.length) void list.updateEmbeddedDocuments("PlaylistSound", matches.map(s => ({ _id: s.id, playing: false }))).catch(() => console.warn("[ZFT] One-shot playlist state update failed."));
          }
        }
      }
    }
    this._syncPlayIcons();
  }
  handleState(message, params = {}) {
    if (message === "stop_all") return this._removePlaying("mood", "ALL");
    if (!["send_full", "send_partial", "send_full_element"].includes(message)) return;
    if (message === "send_full" && params.elements !== undefined) {
      this.#elements.clear();
      this.#samples.clear();
    }
    if (params.elements && typeof params.elements === "object") {
      for (const id of Object.keys(params.elements).map(Number)) {
        if (Number.isInteger(id) && id > 0) this.#elements.add(id);
      }
    }
    if (Object.hasOwn(params, "mood_pk")) this.#mood = Number(params.mood_pk) || null;
    this._syncPlayIcons();
  }
  isPlaying(elementId) {
    const id = Number(String(elementId).split(":").at(-1));
    return String(elementId).startsWith("m:") ? this.#mood === id : this.#elements.has(id) || this.#samples.has(id);
  }
  _syncPlayIcons() {
    const root = ui.syrinscapeBrowser?.element;
    if (!root?.querySelectorAll) return;
    for (const entry of root.querySelectorAll(".entry[data-id]")) {
      const button = entry.querySelector("[data-action=toggle]");
      if (!button) continue;
      const playing = this.isPlaying(entry.dataset.id);
      button.classList.toggle("fa-volume-high", !playing);
      button.classList.toggle("fa-stop", playing);
      button.setAttribute("aria-label", playing ? "Stop" : "Play");
    }
  }

}

/* -------------------------------------------------- */

Hooks.once("init", () => {
  const stg = syrinscapeControl.storage = new SyrinscapeStorage();
  for (const [event, type, start] of [
    ["startSample", "sample", true], ["stopSample", "sample", false],
    ["startElement", "element", true], ["stopElement", "element", false],
  ]) {
    syrinscape.events[event]?.addListener(e => {
      if (start) stg._addPlaying(type, e.detail);
      else stg._removePlaying(type, e.detail);
    });
  }
  syrinscape.player.socketSystem.onMessage.addListener(({ message, params }) => stg.handleState(message, params));
});
