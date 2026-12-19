import { moduleId, legacyModuleIds } from "./constants.mjs";

// removed based on Eon input 
// const { ArrayField, ObjectField, StringField, TypedObjectField } = foundry.data.fields;
const { ArrayField, ObjectField, StringField, TypedObjectField, NumberField } = foundry.data.fields;

export default class SyrinscapeSettingsHandler {
  /**
   * The settings to register.
   * @type {Record<string, object>}
   */
  static get moduleSettings() {
    return {
      authToken: {
        name: "SYRINSCAPE.SETTINGS.AUTH.name",
        hint: "SYRINSCAPE.SETTINGS.AUTH.hint",
        type: new StringField({ blank: true, initial: "" }),
        scope: "world",
        config: true,
        requiresReload: true,
      },

      sessionId: {
        name: "SYRINSCAPE.SETTINGS.SessionId.name",
        type: new StringField(),
        scope: "world",
        config: false,
        onChange: (value) => { if (value && globalThis.syrinscape?.config) syrinscape.config.sessionId = value; },
      },

      bulkData: {
        type: new TypedObjectField(new ObjectField()),
        scope: "world",
        config: false,
        onChange: () => {
          globalThis.syrinscapeControl?.storage?.invalidateCache();
          if (ui.syrinscapeBrowser?.rendered) ui.syrinscapeBrowser.render();
        },
      },

      soundsetInfo: {
        type: new ArrayField(new ObjectField()),
        scope: "world",
        config: false,
        onChange: () => {
          globalThis.syrinscapeControl?.storage?.invalidateCache();
          if (ui.syrinscapeBrowser?.rendered) ui.syrinscapeBrowser.render();
        },
      },

      address: {
        scope: "world",
        config: false,
        type: new StringField({ blank: false }),
        default: "https://syrinscape.com/online/frontend-api",
      },
		localVolume: {
		  name: "SYRINSCAPE.SETTINGS.LocalVolume.name",
		  hint: "SYRINSCAPE.SETTINGS.LocalVolume.hint",
		  scope: "client",
		  config: true,
		  type: new NumberField({
			required: true,
			nullable: false,
			initial: 0.5,
			min: 0,
			max: 1,
			step: 0.05,
		  }),
		  default: 0.5,
		  onChange: (value) => {
			if (globalThis.syrinscapeControl?.playerActive) {
			  syrinscape.player.audioSystem.setLocalVolume(value);
			}
		  },
		},
    };
  }

  /* -------------------------------------------------- */

  /**
   * Register all the settings.
   */
  static registerSettings() {
    for (const [key, value] of Object.entries(this.moduleSettings)) {
      game.settings.register(moduleId, key, value);
    }
  }
}

export function readLegacySetting(scope, key) {
  const storage = game.settings.storage.get(scope);
  for (const id of legacyModuleIds) {
    const raw = storage?.getItem(`${id}.${key}`);
    if (raw != null) { try { return JSON.parse(raw); } catch {} }
  }
  return undefined;
}

// Copy only a predecessor value where this scope has never saved the new key.
export async function migrateLegacySettings() {
  for (const [key, config] of Object.entries(SyrinscapeSettingsHandler.moduleSettings)) {
    // A live session is negotiated anew; never restore a stale persisted session ID.
    if (key === "sessionId" || (config.scope === "world" && !game.user.isActiveGM)) continue;
    const storage = game.settings.storage.get(config.scope);
    if (storage?.getItem(`${moduleId}.${key}`) != null) continue;
    for (const id of legacyModuleIds) {
      const raw = storage?.getItem(`${id}.${key}`);
      if (raw == null) continue;
      try {
        await game.settings.set(moduleId, key, JSON.parse(raw));
        break;
      } catch {
        console.warn("[ZFT] Syrinscape legacy setting could not be copied:", key);
      }
    }
  }
}
