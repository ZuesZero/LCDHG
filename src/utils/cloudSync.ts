import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { optimizeImageDataUrl } from './imageOptimizer';
import { ShowcaseSlide } from '../types';

export type SiteEntryKind =
  | 'brand_logo'
  | 'image_custom'
  | 'showcase_slide'
  | 'section_text'
  | 'page_config'
  | 'map_target'
  | 'activity_log'
  | 'user_avatar';

export const CLOUD_SYNC_EVENT = 'compas:cloud-sync';
export const ADMIN_EMAIL = 'luis.delarosacosio@gmail.com';
const COLLECTION_NAME = 'site_entries';

export function isCloudAdminSignedIn(): boolean {
  const user = auth.currentUser;
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL && user.emailVerified;
}

export function toSafeEntryId(storageKey: string): string {
  const cleaned = storageKey.replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 128) || 'entry';
}

async function sanitizeValueForFirestore(
  value: unknown,
  maxDim = 1000,
  maxBytes = 240000
): Promise<unknown> {
  if (typeof value === 'string') {
    if (value.startsWith('data:image/')) {
      return optimizeImageDataUrl(value, maxDim, maxBytes);
    }
    return value;
  }
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) {
      if (item !== undefined) {
        out.push(await sanitizeValueForFirestore(item, maxDim, maxBytes));
      }
    }
    return out;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = await sanitizeValueForFirestore(v, maxDim, maxBytes);
      }
    }
    return out;
  }
  return value;
}

export async function writeCloudEntry(
  kind: SiteEntryKind,
  storageKey: string,
  rawData: unknown
): Promise<boolean> {
  if (!isCloudAdminSignedIn() || !auth.currentUser) {
    return false;
  }

  const entryId = toSafeEntryId(storageKey);
  const docPath = `${COLLECTION_NAME}/${entryId}`;
  const docRef = doc(db, COLLECTION_NAME, entryId);
  const maxDim = kind === 'page_config' ? 720 : 1000;
  const maxBytes = kind === 'page_config' ? 90000 : 240000;
  const sanitized = await sanitizeValueForFirestore(rawData, maxDim, maxBytes);
  const payload: Record<string, unknown> = { data: sanitized };

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        kind,
        storageKey: storageKey.slice(0, 160),
        isPublic: true,
        payload,
        updatedByUid: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        id: entryId,
        kind,
        storageKey: storageKey.slice(0, 160),
        isPublic: true,
        payload,
        updatedByUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteCloudEntry(storageKey: string): Promise<boolean> {
  if (!isCloudAdminSignedIn()) {
    return false;
  }
  const entryId = toSafeEntryId(storageKey);
  const docPath = `${COLLECTION_NAME}/${entryId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, entryId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

function classifyStorageKey(key: string): SiteEntryKind | null {
  if (key === 'compas_brand_logo_url') return 'brand_logo';
  if (key === 'compas_current_user_avatar') return 'user_avatar';
  if (key.startsWith('compas_img_custom_') || key.startsWith('compas_img_cfg_')) {
    return 'image_custom';
  }
  if (key.startsWith('compas_section_text_v2_')) return 'section_text';
  if (key.startsWith('compas_map_target_')) return 'map_target';
  if (key === 'compas_hierro_activities_v1') return 'activity_log';
  if (
    key.startsWith('compas_bosque_') ||
    key.startsWith('compas_mmabox_') ||
    key.startsWith('compas_staff_')
  ) {
    return 'page_config';
  }
  return null;
}

let knownCloudShowcaseIds = new Set<string>();

export function subscribeToCloudEntries(): () => void {
  const q = query(collection(db, COLLECTION_NAME), where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const cloudSlides: ShowcaseSlide[] = [];
      let sawAnyShowcaseSlideDoc = false;
      let changed = false;

      snapshot.forEach((docSnap) => {
        const docData = docSnap.data() as {
          kind?: SiteEntryKind;
          storageKey?: string;
          payload?: { data?: unknown };
        };
        const kind = docData.kind;
        const storageKey = docData.storageKey;
        const innerData = docData.payload?.data;
        if (!kind || !storageKey || innerData === undefined) return;

        if (kind === 'showcase_slide') {
          sawAnyShowcaseSlideDoc = true;
          const slide = innerData as ShowcaseSlide;
          if (slide && slide.id && slide.imageUrl) {
            cloudSlides.push(slide);
          }
          return;
        }

        try {
          const serialized =
            typeof innerData === 'string' ? innerData : JSON.stringify(innerData);
          const currentLocal = localStorage.getItem(storageKey);
          if (currentLocal !== serialized) {
            localStorage.setItem(storageKey, serialized);
            changed = true;
          }
        } catch {
          // ignore localStorage quota error
        }
      });

      if (sawAnyShowcaseSlideDoc || knownCloudShowcaseIds.size > 0) {
        cloudSlides.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        knownCloudShowcaseIds = new Set(cloudSlides.map((s) => s.id));
        try {
          const serializedSlides = JSON.stringify(cloudSlides);
          if (localStorage.getItem('compas_custom_showcase_slides_v1') !== serializedSlides) {
            localStorage.setItem('compas_custom_showcase_slides_v1', serializedSlides);
            changed = true;
          }
        } catch {
          // ignore
        }
      }

      if (changed) {
        window.dispatchEvent(new CustomEvent(CLOUD_SYNC_EVENT));
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
  );
}

export async function pushAllLocalToCloud(): Promise<{ syncedCount: number }> {
  if (!isCloudAdminSignedIn()) {
    throw new Error('Must sign in with Google as luis.delarosacosio@gmail.com to sync.');
  }

  let syncedCount = 0;
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('compas_')) {
      keys.push(k);
    }
  }

  for (const key of keys) {
    if (key === 'compas_custom_showcase_slides_v1') {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const slides = JSON.parse(raw) as ShowcaseSlide[];
          if (Array.isArray(slides)) {
            for (const slide of slides) {
              if (slide && slide.id) {
                const ok = await writeCloudEntry(
                  'showcase_slide',
                  `compas_showcase_slide_${slide.id}`,
                  slide
                );
                if (ok) syncedCount++;
              }
            }
          }
        }
      } catch {
        // ignore invalid json
      }
      continue;
    }

    const kind = classifyStorageKey(key);
    if (!kind) continue;

    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      let parsed: unknown = raw;
      if (kind !== 'brand_logo' && kind !== 'user_avatar') {
        parsed = JSON.parse(raw);
      }
      const ok = await writeCloudEntry(kind, key, parsed);
      if (ok) syncedCount++;
    } catch {
      // ignore unparseable entry
    }
  }

  return { syncedCount };
}

export function countLocalSyncableEntries(): number {
  let count = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('compas_')) continue;
      if (k === 'compas_custom_showcase_slides_v1') {
        const raw = localStorage.getItem(k);
        if (raw) {
          const arr = JSON.parse(raw) as unknown[];
          if (Array.isArray(arr)) count += arr.length;
        }
        continue;
      }
      if (classifyStorageKey(k)) count++;
    }
  } catch {
    // ignore
  }
  return count;
}

export function exportLocalCustomizationsJson(): string {
  const dump: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (
      k &&
      k.startsWith('compas_') &&
      k !== 'compas_current_user_email' &&
      k !== 'compas_current_user_name'
    ) {
      const val = localStorage.getItem(k);
      if (val !== null) dump[k] = val;
    }
  }
  return JSON.stringify(dump, null, 2);
}

export function importLocalCustomizationsJson(rawJson: string): number {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  let count = 0;
  for (const [k, v] of Object.entries(parsed)) {
    if (k.startsWith('compas_') && typeof v === 'string') {
      localStorage.setItem(k, v);
      count++;
    }
  }
  window.dispatchEvent(new CustomEvent(CLOUD_SYNC_EVENT));
  return count;
}
