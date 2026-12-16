"use client";

// The whole "database" lives in the browser's localStorage. Components read it through
// useDB() and re-render whenever it changes (also across tabs).

import { useSyncExternalStore } from "react";
import type { DB, Session } from "../types";
import { DB_VERSION, seed } from "./seed";

const DB_KEY = "sharath_db_v1";
const SESSION_KEY = "sharath_session_v1";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === DB_KEY || e.key === SESSION_KEY) {
      dbCache.raw = undefined; // force a re-read
      sessionCache.raw = undefined;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

// ---- database
let dbCache: { raw: string | null | undefined; value: DB | null } = { raw: undefined, value: null };

export function getDB(): DB | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(DB_KEY);
  if (raw === dbCache.raw && dbCache.value) return dbCache.value;
  let value: DB | null = null;
  if (raw) {
    try {
      value = JSON.parse(raw) as DB;
    } catch {
      value = null;
    }
  }
  if (!value || value.version !== DB_VERSION) {
    value = seed();
    const fresh = JSON.stringify(value);
    localStorage.setItem(DB_KEY, fresh);
    // a saved session may point at a customer that no longer exists in the new data
    localStorage.removeItem(SESSION_KEY);
    sessionCache = { raw: undefined, value: VISITOR };
    dbCache = { raw: fresh, value };
    return value;
  }
  dbCache = { raw, value };
  return value;
}

export function saveDB(db: DB) {
  const raw = JSON.stringify(db);
  localStorage.setItem(DB_KEY, raw);
  dbCache = { raw, value: db };
  emit();
}

/** Change the database. The callback gets a copy; whatever it changes is saved. */
export function update(fn: (db: DB) => void) {
  const current = getDB();
  if (!current) return;
  const copy = structuredClone(current);
  fn(copy);
  saveDB(copy);
}

export function useDB(): DB | null {
  return useSyncExternalStore(subscribe, getDB, () => null);
}

// ---- session: who is looking at the site (no passwords, just a role switch for the demo)
const VISITOR: Session = { role: "visitor" };
let sessionCache: { raw: string | null | undefined; value: Session } = { raw: undefined, value: VISITOR };

export function getSession(): Session {
  if (typeof window === "undefined") return VISITOR;
  const raw = localStorage.getItem(SESSION_KEY);
  if (raw === sessionCache.raw) return sessionCache.value;
  let value = VISITOR;
  if (raw) {
    try {
      value = JSON.parse(raw) as Session;
    } catch {
      value = VISITOR;
    }
  }
  sessionCache = { raw, value };
  return value;
}

export function setSession(s: Session) {
  const raw = JSON.stringify(s);
  localStorage.setItem(SESSION_KEY, raw);
  sessionCache = { raw, value: s };
  emit();
}

export function useSession(): Session {
  return useSyncExternalStore(subscribe, getSession, () => VISITOR);
}

export function resetAll() {
  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(SESSION_KEY);
  dbCache = { raw: undefined, value: null };
  sessionCache = { raw: undefined, value: VISITOR };
  emit();
}
