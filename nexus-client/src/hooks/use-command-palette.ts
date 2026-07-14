"use client";

import { useCallback, useEffect } from "react";
import { useUIStore } from "@/store/ui.store";

const RECENT_SEARCHES_KEY = "nexus:recent-searches";
const MAX_RECENT = 5;

export function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string): string[] {
  const q = query.trim();
  if (!q || typeof window === "undefined") return getRecentSearches();
  const next = [q, ...getRecentSearches().filter((s) => s !== q)].slice(
    0,
    MAX_RECENT
  );
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  return next;
}

/**
 * Global Ctrl/Cmd+K listener + helpers for the command palette.
 * Arrow navigation / Enter are handled by cmdk inside the palette UI.
 */
export function useCommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    openModal,
    closeModal,
  } = useUIStore();

  const open = useCallback(
    () => setCommandPaletteOpen(true),
    [setCommandPaletteOpen]
  );
  const close = useCallback(
    () => setCommandPaletteOpen(false),
    [setCommandPaletteOpen]
  );
  const toggle = useCallback(
    () => setCommandPaletteOpen(!commandPaletteOpen),
    [commandPaletteOpen, setCommandPaletteOpen]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const meta = event.metaKey || event.ctrlKey;

      // Ctrl/Cmd + K → toggle palette
      if (meta && key === "k") {
        event.preventDefault();
        setCommandPaletteOpen(!useUIStore.getState().commandPaletteOpen);
        return;
      }

      // Esc closes palette (cmdk also handles this; backup)
      if (key === "escape" && useUIStore.getState().commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCommandPaletteOpen]);

  return {
    open: commandPaletteOpen,
    setOpen: setCommandPaletteOpen,
    openPalette: open,
    closePalette: close,
    togglePalette: toggle,
    openModal,
    closeModal,
    getRecentSearches,
    pushRecentSearch,
  };
}
