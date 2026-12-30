import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { BrandId, FeedItem, LowaraCatalogItem } from '../types/feed';

// User-provided Firebase configuration for project: distributor-assist
const firebaseConfig = {
  apiKey: 'AIzaSyANMsaMZ1tG1TDl9pRxPHWKXscUF-Ip63g',
  authDomain: 'distributor-assist.firebaseapp.com',
  projectId: 'distributor-assist',
  storageBucket: 'distributor-assist.firebasestorage.app',
  messagingSenderId: '490993358186',
  appId: '1:490993358186:web:69bdbb6cd92f7707c9c113',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAccount() {
  return signOut(auth);
}

function clamp(value: string | undefined, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `item_${Date.now()}`;
}

export function buildFeedPayload(uid: string, item: FeedItem): Record<string, unknown> {
  const data: Record<string, unknown> = {
    ownerId: uid,
    brand: item.brand,
    kind: item.kind,
    titleEn: clamp(item.titleEn, 300) || 'Untitled',
    excerptEn: clamp(item.excerptEn, 3000) || clamp(item.titleEn, 300) || 'Details',
    sourceUrl: clamp(item.sourceUrl, 600) || 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: clamp(item.publishedAt, 64) || new Date().toISOString(),
    year: Number.isFinite(item.year) && item.year >= 2026 ? Math.floor(item.year) : 2026,
  };

  const optFields: Array<[string, string | undefined, number]> = [
    ['titleAr', item.titleAr, 300],
    ['excerptAr', item.excerptAr, 3000],
    ['fullTextEn', item.fullTextEn, 16000],
    ['exhibitionLocation', item.exhibitionLocation, 200],
    ['exhibitionShowcaseAr', item.exhibitionShowcaseAr, 1500],
    ['exhibitionShowcaseEn', item.exhibitionShowcaseEn, 1500],
    ['keySpecsAr', item.keySpecsAr, 1000],
    ['yemenSummaryAr', item.yemenSummaryAr, 4000],
    ['translatedAr', item.translatedAr, 16000],
    ['imageUrl', item.imageUrl, 600],
  ];

  for (const [key, value, maxLen] of optFields) {
    const safe = clamp(value, maxLen);
    if (safe !== undefined) data[key] = safe;
  }

  return data;
}

export function buildCatalogPayload(
  uid: string,
  catalog: LowaraCatalogItem,
  fallbackBrand: BrandId
): Record<string, unknown> {
  const data: Record<string, unknown> = {
    ownerId: uid,
    brand: catalog.brand || fallbackBrand,
    titleAr: clamp(catalog.titleAr, 300) || clamp(catalog.titleEn, 300) || 'Catalog',
    titleEn: clamp(catalog.titleEn, 300) || clamp(catalog.titleAr, 300) || 'Catalog',
    series: clamp(catalog.series, 120) || 'Official',
    url: clamp(catalog.url, 600) || 'https://www.xylem.com/en-uk/brand/lowara/',
  };

  if (catalog.category) data.category = catalog.category;
  const descAr = clamp(catalog.descriptionAr, 2000);
  if (descAr !== undefined) data.descriptionAr = descAr;
  const descEn = clamp(catalog.descriptionEn, 2000);
  if (descEn !== undefined) data.descriptionEn = descEn;
  const formatLabel = clamp(catalog.formatLabel, 80);
  if (formatLabel !== undefined) data.formatLabel = formatLabel;
  const archivedAt = clamp(catalog.archivedAt, 64);
  if (archivedAt !== undefined) data.archivedAt = archivedAt;
  if (typeof catalog.isAutoDiscovered === 'boolean') {
    data.isAutoDiscovered = catalog.isAutoDiscovered;
  }
  const yemenSummaryAr = clamp(catalog.yemenSummaryAr, 4000);
  if (yemenSummaryAr !== undefined) data.yemenSummaryAr = yemenSummaryAr;
  const translatedAr = clamp(catalog.translatedAr, 8000);
  if (translatedAr !== undefined) data.translatedAr = translatedAr;

  return data;
}

export async function loadCloudFeedItems(
  uid: string
): Promise<{ items: FeedItem[]; existingDocIds: Set<string> }> {
  const colPath = `users/${uid}/feedItems`;
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    const existingDocIds = new Set<string>();
    const items: FeedItem[] = [];

    snap.forEach((docSnap) => {
      existingDocIds.add(docSnap.id);
      const d = docSnap.data();
      items.push({
        id: docSnap.id,
        brand: d.brand as BrandId,
        kind: d.kind as FeedItem['kind'],
        titleAr: typeof d.titleAr === 'string' ? d.titleAr : undefined,
        titleEn: String(d.titleEn || ''),
        excerptAr: typeof d.excerptAr === 'string' ? d.excerptAr : undefined,
        excerptEn: String(d.excerptEn || ''),
        fullTextEn: typeof d.fullTextEn === 'string' ? d.fullTextEn : undefined,
        exhibitionLocation:
          typeof d.exhibitionLocation === 'string' ? d.exhibitionLocation : undefined,
        exhibitionShowcaseAr:
          typeof d.exhibitionShowcaseAr === 'string' ? d.exhibitionShowcaseAr : undefined,
        exhibitionShowcaseEn:
          typeof d.exhibitionShowcaseEn === 'string' ? d.exhibitionShowcaseEn : undefined,
        keySpecsAr: typeof d.keySpecsAr === 'string' ? d.keySpecsAr : undefined,
        yemenSummaryAr: typeof d.yemenSummaryAr === 'string' ? d.yemenSummaryAr : undefined,
        translatedAr: typeof d.translatedAr === 'string' ? d.translatedAr : undefined,
        sourceUrl: String(d.sourceUrl || ''),
        publishedAt: String(d.publishedAt || ''),
        year: typeof d.year === 'number' ? d.year : 2026,
        imageUrl: typeof d.imageUrl === 'string' ? d.imageUrl : undefined,
      });
    });

    return { items, existingDocIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveCloudFeedItem(
  uid: string,
  item: FeedItem,
  existingDocIds: Set<string>
): Promise<string> {
  const docId = sanitizeDocId(item.id);
  const colPath = `users/${uid}/feedItems`;
  const ref = doc(db, colPath, docId);
  const payload = buildFeedPayload(uid, item);
  try {
    if (existingDocIds.has(docId)) {
      const updatePatch: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      for (const key of [
        'titleAr',
        'excerptAr',
        'fullTextEn',
        'yemenSummaryAr',
        'translatedAr',
      ]) {
        if (payload[key] !== undefined) updatePatch[key] = payload[key];
      }
      await updateDoc(ref, updatePatch);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      existingDocIds.add(docId);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingDocIds.has(docId) ? OperationType.UPDATE : OperationType.CREATE,
      `${colPath}/${docId}`
    );
  }
}

export async function loadCloudCatalogNotes(
  uid: string
): Promise<{ notes: LowaraCatalogItem[]; existingDocIds: Set<string> }> {
  const colPath = `users/${uid}/catalogNotes`;
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const existingDocIds = new Set<string>();
    const notes: LowaraCatalogItem[] = [];

    snap.forEach((docSnap) => {
      existingDocIds.add(docSnap.id);
      const d = docSnap.data();
      notes.push({
        id: docSnap.id,
        brand: d.brand === 'weg' ? 'weg' : 'lowara',
        category: d.category as LowaraCatalogItem['category'],
        titleAr: String(d.titleAr || ''),
        titleEn: String(d.titleEn || ''),
        series: String(d.series || ''),
        descriptionAr: String(d.descriptionAr || ''),
        descriptionEn: String(d.descriptionEn || ''),
        url: String(d.url || ''),
        formatLabel: String(d.formatLabel || 'PDF رسمي'),
        archivedAt: String(d.archivedAt || new Date().toISOString()),
        isAutoDiscovered: Boolean(d.isAutoDiscovered),
        yemenSummaryAr: typeof d.yemenSummaryAr === 'string' ? d.yemenSummaryAr : undefined,
        translatedAr: typeof d.translatedAr === 'string' ? d.translatedAr : undefined,
      });
    });

    return { notes, existingDocIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveCloudCatalogNote(
  uid: string,
  catalog: LowaraCatalogItem,
  fallbackBrand: BrandId,
  existingDocIds: Set<string>
): Promise<string> {
  const docId = sanitizeDocId(catalog.id);
  const colPath = `users/${uid}/catalogNotes`;
  const ref = doc(db, colPath, docId);
  const payload = buildCatalogPayload(uid, catalog, fallbackBrand);
  try {
    if (existingDocIds.has(docId)) {
      const updatePatch: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      for (const key of ['titleAr', 'descriptionAr', 'yemenSummaryAr', 'translatedAr']) {
        if (payload[key] !== undefined) updatePatch[key] = payload[key];
      }
      await updateDoc(ref, updatePatch);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      existingDocIds.add(docId);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingDocIds.has(docId) ? OperationType.UPDATE : OperationType.CREATE,
      `${colPath}/${docId}`
    );
  }
}
