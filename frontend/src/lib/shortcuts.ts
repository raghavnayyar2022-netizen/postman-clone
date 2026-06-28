export const isMac =
  typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC");

export const modKey = isMac ? "⌘" : "Ctrl";

export const KEYBOARD_SHORTCUTS: { keys: string; label: string }[] = [
  { keys: `${modKey} + Enter`, label: "Send the current request" },
  { keys: `${modKey} + S`, label: "Save the current request" },
  { keys: `${modKey} + T`, label: "Open a new request tab" },
  { keys: `${modKey} + W`, label: "Close the active tab" },
  { keys: "?", label: "Show shortcuts panel" },
  { keys: "Esc", label: "Close any open modal" },
];