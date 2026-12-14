import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

/** `${projectId}:${itemKey}` -> checked */
export type ProjectCheckMap = Record<string, boolean>;
/** projectId -> artifact URL (repo, report, demo) */
export type ProjectArtifactMap = Record<string, string>;

export function loadProjectChecks(): ProjectCheckMap {
  const raw = readJson<unknown>(STORAGE_KEYS.projectChecks, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as ProjectCheckMap;
  return {};
}

export function toggleProjectCheck(key: string): void {
  const all = loadProjectChecks();
  if (all[key]) delete all[key];
  else all[key] = true;
  writeJson(STORAGE_KEYS.projectChecks, all);
  emit(EVENTS.projects);
}

export function loadProjectArtifacts(): ProjectArtifactMap {
  const raw = readJson<unknown>(STORAGE_KEYS.projectArtifacts, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as ProjectArtifactMap;
  return {};
}

export function saveProjectArtifact(projectId: string, url: string): void {
  const all = loadProjectArtifacts();
  const clean = url.trim();
  if (!clean) delete all[projectId];
  else all[projectId] = clean;
  writeJson(STORAGE_KEYS.projectArtifacts, all);
  emit(EVENTS.projects);
}

/** Only https links are rendered as clickable artifacts. */
export function isSafeArtifactUrl(url: string | undefined): url is string {
  return !!url && /^https:\/\/[^\s]+$/i.test(url);
}
