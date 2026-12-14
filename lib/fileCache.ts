'use client';

const DB_NAME = 'rz_tools_file_cache_v1';
const STORE_NAME = 'files';
const CACHE_STORAGE_NAME = 'rz-tools-downloads-v1';
const COOKIE_NAME = 'rz_cached_files_v1';
export const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export interface CachedFileRecord {
  id: string;
  toolSlug: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: number;
  expiresAt: number;
  meta?: string;
  blob: Blob;
}

interface CookieFileSummary {
  id: string;
  toolSlug: string;
  filename: string;
  size: number;
  expiresAt: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('toolSlug', 'toolSlug', { unique: false });
        store.createIndex('expiresAt', 'expiresAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readMetadataCookie(): CookieFileSummary[] {
  if (typeof document === 'undefined') return [];
  try {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${COOKIE_NAME}=`));
    if (!match) return [];
    const raw = decodeURIComponent(match.split('=').slice(1).join('='));
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter(
      (item): item is CookieFileSummary =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CookieFileSummary).id === 'string' &&
        typeof (item as CookieFileSummary).expiresAt === 'number' &&
        (item as CookieFileSummary).expiresAt > now
    );
  } catch {
    return [];
  }
}

function writeMetadataCookie(entries: CookieFileSummary[]): void {
  if (typeof document === 'undefined') return;
  try {
    const now = Date.now();
    const active = entries.filter((e) => e.expiresAt > now).slice(0, 20);
    if (active.length === 0) {
      document.cookie = `${COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`;
      return;
    }
    const maxExpiry = Math.max(...active.map((e) => e.expiresAt));
    const maxAgeSec = Math.max(1, Math.ceil((maxExpiry - now) / 1000));
    const encoded = encodeURIComponent(JSON.stringify(active));
    // Keep cookie comfortably below the 4KB browser limit
    const safeValue = encoded.length < 3400 ? encoded : encodeURIComponent(JSON.stringify(active.slice(0, 8)));
    document.cookie = `${COOKIE_NAME}=${safeValue}; max-age=${maxAgeSec}; path=/; SameSite=Lax`;
  } catch {
    // Ignore restricted cookie contexts gracefully
  }
}

function cacheKeyUrl(id: string): string {
  return `/__rz_cached_download/${encodeURIComponent(id)}`;
}

async function putInCacheStorage(id: string, blob: Blob, filename: string): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    const headers = new Headers({
      'Content-Type': blob.type || 'application/octet-stream',
      'X-RZ-Filename': encodeURIComponent(filename),
    });
    await cache.put(cacheKeyUrl(id), new Response(blob, { headers }));
  } catch {
    // CacheStorage may be unavailable in non-secure/private tabs; IndexedDB remains primary
  }
}

async function deleteFromCacheStorage(id: string): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    await cache.delete(cacheKeyUrl(id));
  } catch {
    // Ignore
  }
}

async function getBlobFromCacheStorage(id: string): Promise<Blob | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    const res = await cache.match(cacheKeyUrl(id));
    return res ? await res.blob() : null;
  } catch {
    return null;
  }
}

function notifyCacheChange(toolSlug: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('rz-file-cache-updated', { detail: { toolSlug } })
  );
}

export async function saveCachedFiles(
  toolSlug: string,
  items: { filename: string; blob: Blob; meta?: string }[],
  ttlMinutes = 15
): Promise<CachedFileRecord[]> {
  if (typeof window === 'undefined' || items.length === 0) return [];
  const now = Date.now();
  const expiresAt = now + ttlMinutes * 60 * 1000;

  const records: CachedFileRecord[] = items.map((item, idx) => ({
    id: `${toolSlug}-${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    toolSlug,
    filename: item.filename,
    mimeType: item.blob.type || 'application/octet-stream',
    size: item.blob.size,
    createdAt: now,
    expiresAt,
    meta: item.meta,
    blob: item.blob,
  }));

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      records.forEach((rec) => store.put(rec));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback solely to CacheStorage + cookie if IndexedDB is blocked
  }

  await Promise.all(
    records.map((rec) => putInCacheStorage(rec.id, rec.blob, rec.filename))
  );

  const existingCookie = readMetadataCookie();
  const nextCookie: CookieFileSummary[] = [
    ...records.map((r) => ({
      id: r.id,
      toolSlug: r.toolSlug,
      filename: r.filename,
      size: r.size,
      expiresAt: r.expiresAt,
    })),
    ...existingCookie,
  ];
  writeMetadataCookie(nextCookie);
  notifyCacheChange(toolSlug);
  return records;
}

export async function getCachedFilesForTool(
  toolSlug: string
): Promise<CachedFileRecord[]> {
  if (typeof window === 'undefined') return [];
  const now = Date.now();
  const valid: CachedFileRecord[] = [];
  const expiredIds: string[] = [];

  try {
    const db = await openDb();
    const all = await new Promise<CachedFileRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as CachedFileRecord[]) || []);
      req.onerror = () => reject(req.error);
    });

    for (const rec of all) {
      if (rec.expiresAt <= now) {
        expiredIds.push(rec.id);
      } else if (rec.toolSlug === toolSlug) {
        valid.push(rec);
      }
    }

    if (expiredIds.length > 0) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        expiredIds.forEach((id) => store.delete(id));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      await Promise.all(expiredIds.map((id) => deleteFromCacheStorage(id)));
    }
    db.close();
  } catch {
    // Fallback: restore from cookie index + CacheStorage
    const summaries = readMetadataCookie().filter((s) => s.toolSlug === toolSlug);
    for (const summary of summaries) {
      const blob = await getBlobFromCacheStorage(summary.id);
      if (blob) {
        valid.push({
          id: summary.id,
          toolSlug: summary.toolSlug,
          filename: summary.filename,
          mimeType: blob.type || 'application/octet-stream',
          size: blob.size,
          createdAt: summary.expiresAt - DEFAULT_CACHE_TTL_MS,
          expiresAt: summary.expiresAt,
          blob,
        });
      }
    }
  }

  // Keep cookie pruned to active entries
  writeMetadataCookie(readMetadataCookie());

  return valid.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteCachedFile(id: string, toolSlug: string): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Ignore
  }
  await deleteFromCacheStorage(id);
  const next = readMetadataCookie().filter((item) => item.id !== id);
  writeMetadataCookie(next);
  notifyCacheChange(toolSlug);
}

export async function clearCachedFilesForTool(toolSlug: string): Promise<void> {
  const existing = await getCachedFilesForTool(toolSlug);
  await Promise.all(existing.map((item) => deleteCachedFile(item.id, toolSlug)));
}
