export const moduleId = "zft-syrinscape-player";
export const flagScope = `flags.${moduleId}.`;
/** @type {import("@client/applications/forms/fields.mjs").FormSelectOption} */
export const soundTypes = [{
  value: "element",
  label: "SYRINSCAPE.SoundType.Element",
}, {
  value: "mood",
  label: "SYRINSCAPE.SoundType.Mood",
}];

// Read-only fallback for documents and settings created by either predecessor.
export const legacyModuleIds = Object.freeze(["zantors-forked-syrinscape-control", "syrinscape-control"]);
export function readFlag(document, key) {
  for (const id of [moduleId, ...legacyModuleIds]) {
    const flags = document?.flags?.[id];
    if (flags && Object.hasOwn(flags, key)) return flags[key];
  }
  return undefined;
}
export function readDropFlags(drop) {
  const data = drop?.data ?? drop;
  for (const id of [moduleId, ...legacyModuleIds]) {
    const flags = data?.flags?.[id];
    if (flags?.soundType && flags?.soundId) return flags;
  }
  return {};
}
