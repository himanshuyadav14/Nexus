const AUTH_NEXT_KEY = "nexus_auth_next";

export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

/** Persist post-login redirect (survives auth page remounts). */
export function stashAuthNext(path: string | null | undefined) {
  const safe = safeNextPath(path);
  if (typeof window === "undefined") return;
  if (safe) {
    window.sessionStorage.setItem(AUTH_NEXT_KEY, safe);
  }
}

export function peekAuthNext(): string | null {
  if (typeof window === "undefined") return null;
  return safeNextPath(window.sessionStorage.getItem(AUTH_NEXT_KEY));
}

/** Read redirect from ?next= or sessionStorage, then clear stash. */
export function consumeAuthNext(): string | null {
  if (typeof window === "undefined") return null;
  const fromQuery = safeNextPath(
    new URLSearchParams(window.location.search).get("next")
  );
  const fromStore = peekAuthNext();
  const next = fromQuery || fromStore;
  window.sessionStorage.removeItem(AUTH_NEXT_KEY);
  return next;
}
