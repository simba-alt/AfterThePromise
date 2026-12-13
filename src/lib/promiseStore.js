/**
 * AfterThePromise — local data layer.
 *
 * Everything lives in localStorage under a single versioned key. The module
 * keeps an in-memory copy, persists on every mutation and notifies subscribers
 * so every screen (tracker, evidence, dashboard) stays in sync in real time.
 */
import { useEffect, useState } from "react";

const STORAGE_KEY = "afterthepromise.v1";
const MAX_ACTIVITY = 40;
const isBrowser = typeof window !== "undefined";

export const STATUSES = ["Completed", "In Progress", "Delayed", "Unverified"];

export const STATUS_META = {
  Completed: {
    key: "completed",
    tip: "Delivered and backed by verified evidence.",
  },
  "In Progress": {
    key: "inprogress",
    tip: "Work has started and is moving forward.",
  },
  Delayed: {
    key: "delayed",
    tip: "Deadline slipped or progress has stalled.",
  },
  Unverified: {
    key: "unverified",
    tip: "Announced, but no outcome has been confirmed yet.",
  },
};

let state = null;
let loadError = null;
const listeners = new Set();

/* ---------------------------------------------------------------- helpers */

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/** Strips angle brackets and caps length so submitted text can never be markup. */
export function cleanText(value, max = 2000) {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function emit() {
  listeners.forEach((listener) => listener());
}

function persist() {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    throw new Error(
      "Could not save to this browser's storage — it may be full. Remove a large attachment and try again."
    );
  }
}

function logActivity(next, type, message) {
  const entry = { id: uid("act"), type, message, timestamp: nowIso() };
  return [entry, ...(next.activity || [])].slice(0, MAX_ACTIVITY);
}

function commit(next) {
  state = { ...next, lastUpdated: nowIso() };
  try {
    persist();
  } finally {
    emit();
  }
}

/* ------------------------------------------------------------- seed data */

function createSeed() {
  const stamp = nowIso();
  const base = [
    {
      id: "demo_park",
      title: "Build a new community park",
      organization: "Demo Mayor Johnson",
      date: "2024-01-15",
      status: "In Progress",
      description:
        "Promised to build a 5-acre community park in the downtown area.",
      source: "",
    },
    {
      id: "demo_energy",
      title: "Reduce office energy use by 30%",
      organization: "Demo Corporation Y",
      date: "2024-03-01",
      status: "Delayed",
      description:
        "Announced a plan to reduce energy consumption across all office buildings.",
      source: "",
    },
    {
      id: "demo_coding",
      title: "Launch free coding classes",
      organization: "Demo City Council",
      date: "2024-06-10",
      status: "Unverified",
      description:
        "Promised to launch free weekly coding classes for residents.",
      source: "",
    },
  ];

  const promises = base.map((item) => ({
    ...item,
    isDemo: true,
    createdAt: stamp,
    updatedAt: stamp,
  }));

  const activity = promises
    .map((item) => ({
      id: uid("act"),
      type: "promise_added",
      message: `Promise added: ${item.title}`,
      timestamp: stamp,
    }))
    .reverse();

  return { promises, evidence: [], activity, lastUpdated: stamp };
}

/* ------------------------------------------------------------ normalising */

function normalise(parsed) {
  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.promises)) {
    throw new Error("Unrecognised data shape");
  }

  const promises = parsed.promises.map((item) => ({
    id: String(item.id || uid("p")),
    title: cleanText(item.title, 160) || "Untitled promise",
    organization: cleanText(item.organization, 160),
    description: cleanText(item.description, 2000),
    date: typeof item.date === "string" ? item.date.slice(0, 10) : "",
    status: STATUSES.includes(item.status) ? item.status : "Unverified",
    source: typeof item.source === "string" ? item.source : "",
    isDemo: Boolean(item.isDemo),
    createdAt: item.createdAt || nowIso(),
    updatedAt: item.updatedAt || nowIso(),
  }));

  const evidence = Array.isArray(parsed.evidence)
    ? parsed.evidence
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          id: String(item.id || uid("ev")),
          promiseId: String(item.promiseId || ""),
          title: cleanText(item.title, 160),
          url: typeof item.url === "string" ? item.url : "",
          description: cleanText(item.description, 1200),
          fileName: typeof item.fileName === "string" ? item.fileName : "",
          fileType: typeof item.fileType === "string" ? item.fileType : "",
          fileDataUrl:
            typeof item.fileDataUrl === "string" ? item.fileDataUrl : "",
          verified: Boolean(item.verified),
          createdAt: item.createdAt || nowIso(),
        }))
    : [];

  const activity = Array.isArray(parsed.activity)
    ? parsed.activity
        .filter((item) => item && typeof item === "object")
        .slice(0, MAX_ACTIVITY)
        .map((item) => ({
          id: String(item.id || uid("act")),
          type: String(item.type || "promise_added"),
          message: cleanText(item.message, 240),
          timestamp: item.timestamp || nowIso(),
        }))
    : [];

  return {
    promises,
    evidence,
    activity,
    lastUpdated: parsed.lastUpdated || nowIso(),
  };
}

/* ------------------------------------------------------------------ init */

export function initStore() {
  if (!isBrowser || state || loadError) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state = createSeed();
      persist();
      return;
    }
    state = normalise(JSON.parse(raw));
  } catch (err) {
    loadError =
      "Data could not be loaded. Please clear your browser data for this site and try again.";
  }
}

export function getStoreState() {
  return state;
}

export function getStoreError() {
  return loadError;
}

/** Wipes stored data and reloads, used by the recovery screen. */
export function resetStore() {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    /* ignore — reload below is the real recovery */
  }
  window.location.reload();
}

/* -------------------------------------------------------------- mutations */

export function addPromise(input) {
  const stamp = nowIso();
  const promise = {
    id: uid("p"),
    title: cleanText(input.title, 160),
    organization: cleanText(input.organization, 160),
    description: cleanText(input.description, 2000),
    date: input.date,
    status: STATUSES.includes(input.status) ? input.status : "Unverified",
    source: input.source || "",
    isDemo: false,
    createdAt: stamp,
    updatedAt: stamp,
  };
  commit({
    ...state,
    promises: [promise, ...state.promises],
    activity: logActivity(state, "promise_added", `Promise added: ${promise.title}`),
  });
  return promise;
}

export function updatePromise(id, patch) {
  const current = state.promises.find((item) => item.id === id);
  if (!current) return;
  const updated = {
    ...current,
    ...patch,
    title: cleanText(patch.title ?? current.title, 160),
    organization: cleanText(patch.organization ?? current.organization, 160),
    description: cleanText(patch.description ?? current.description, 2000),
    status: STATUSES.includes(patch.status) ? patch.status : current.status,
    updatedAt: nowIso(),
  };
  commit({
    ...state,
    promises: state.promises.map((item) => (item.id === id ? updated : item)),
    activity: logActivity(state, "promise_edited", `Promise updated: ${updated.title}`),
  });
}

export function deletePromise(id) {
  const target = state.promises.find((item) => item.id === id);
  if (!target) return;
  commit({
    ...state,
    promises: state.promises.filter((item) => item.id !== id),
    evidence: state.evidence.filter((item) => item.promiseId !== id),
    activity: logActivity(state, "promise_deleted", `Promise deleted: ${target.title}`),
  });
}

export function addEvidence(promiseId, input) {
  const promise = state.promises.find((item) => item.id === promiseId);
  if (!promise) return;
  const entry = {
    id: uid("ev"),
    promiseId,
    title: cleanText(input.title, 160),
    url: input.url,
    description: cleanText(input.description || "", 1200),
    fileName: input.fileName || "",
    fileType: input.fileType || "",
    fileDataUrl: input.fileDataUrl || "",
    verified: false,
    createdAt: nowIso(),
  };
  commit({
    ...state,
    evidence: [entry, ...state.evidence],
    activity: logActivity(
      state,
      "evidence_added",
      `Evidence added to "${promise.title}": ${entry.title}`
    ),
  });
  return entry;
}

export function verifyEvidence(id) {
  const entry = state.evidence.find((item) => item.id === id);
  if (!entry) return;
  const promise = state.promises.find((item) => item.id === entry.promiseId);
  commit({
    ...state,
    evidence: state.evidence.map((item) =>
      item.id === id ? { ...item, verified: true } : item
    ),
    activity: logActivity(
      state,
      "evidence_verified",
      `Evidence verified for "${promise ? promise.title : "promise"}": ${entry.title}`
    ),
  });
}

export function deleteEvidence(id) {
  const entry = state.evidence.find((item) => item.id === id);
  if (!entry) return;
  const promise = state.promises.find((item) => item.id === entry.promiseId);
  commit({
    ...state,
    evidence: state.evidence.filter((item) => item.id !== id),
    activity: logActivity(
      state,
      "evidence_deleted",
      `Evidence removed from "${promise ? promise.title : "promise"}": ${entry.title}`
    ),
  });
}

export function changeStatus(id, status) {
  const promise = state.promises.find((item) => item.id === id);
  if (!promise || !STATUSES.includes(status) || promise.status === status) return;
  commit({
    ...state,
    promises: state.promises.map((item) =>
      item.id === id ? { ...item, status, updatedAt: nowIso() } : item
    ),
    activity: logActivity(
      state,
      "status_changed",
      `Status changed to ${status}: ${promise.title}`
    ),
  });
}

/* ------------------------------------------------------------------ hooks */

export function usePromiseStore() {
  const [, tick] = useState(0);

  useEffect(() => {
    initStore();
    const bump = () => tick((value) => value + 1);
    listeners.add(bump);
    bump();
    return () => {
      listeners.delete(bump);
    };
  }, []);

  return {
    state,
    error: loadError,
    ready: Boolean(state) || Boolean(loadError),
  };
}

export function countEvidence(stateArg, promiseId) {
  const list = stateArg.evidence.filter((item) => item.promiseId === promiseId);
  return {
    total: list.length,
    verified: list.filter((item) => item.verified).length,
  };
}
