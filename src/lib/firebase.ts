import { initializeApp } from 'firebase/app';
import { Capacitor } from '@capacitor/core';
import {
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  writeBatch,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ApprovalRequest,
  AuditLog,
  ChatMessage,
  FamilyEvent,
  FamilyMember,
  FamilyNote,
  LedgerEntry,
  MarriageRecord,
  UserProfile,
} from '../types/mfs';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Persist Google sign-in reliably across Android WebView restarts
setPersistence(auth, browserLocalPersistence).catch(() => {});

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_AUTH_CONSOLE_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

export function getCurrentAuthHost(): string {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return 'localhost';
}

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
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
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export class AuthActionError extends Error {
  code: string;
  host: string;
  constructor(code: string, message: string, host = getCurrentAuthHost()) {
    super(message);
    this.name = 'AuthActionError';
    this.code = code;
    this.host = host;
  }
}

function normalizeAuthError(err: unknown): AuthActionError {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  const message = err instanceof Error ? err.message : String(err);
  const host = getCurrentAuthHost();

  if (code === 'auth/unauthorized-domain' || message.includes('auth/unauthorized-domain')) {
    return new AuthActionError(
      'auth/unauthorized-domain',
      `Domain "${host}" is not authorized in Firebase Auth (${firebaseConfig.projectId}).`,
      host
    );
  }
  if (code === 'auth/popup-blocked') {
    return new AuthActionError(
      'auth/popup-blocked',
      'Sign-in popup was blocked. Allow popups or open MFS91 in Chrome to sign in.',
      host
    );
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return new AuthActionError(
      'auth/popup-closed-by-user',
      'Sign-in was cancelled before finishing. Please try again.',
      host
    );
  }
  if (
    code === 'auth/operation-not-supported-in-this-environment' ||
    message.includes('disallowed_useragent')
  ) {
    return new AuthActionError(
      'auth/disallowed-useragent',
      'Google blocks sign-in inside embedded Android WebViews. Open MFS91 in Chrome (Install App / PWA) to link your Google account.',
      host
    );
  }
  if (code === 'auth/network-request-failed') {
    return new AuthActionError(
      'auth/network-request-failed',
      'Network error while connecting to Google. Check your internet connection and try again.',
      host
    );
  }
  return new AuthActionError(code || 'auth/unknown', message, host);
}

export async function completeGoogleRedirectSignIn(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    await setPersistence(auth, browserLocalPersistence).catch(() => {});
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err: unknown) {
    const normalized = normalizeAuthError(err);
    // On native Android WebView, fall back to redirect when popup is blocked or unsupported
    if (
      Capacitor.isNativePlatform() &&
      (normalized.code === 'auth/popup-blocked' || normalized.code === 'auth/disallowed-useragent')
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return null;
      } catch (redirectErr) {
        throw normalizeAuthError(redirectErr);
      }
    }
    throw normalized;
  }
}

export async function signOutUser(): Promise<void> {
  await fbSignOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

function cap(val: unknown, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateDocId(prefix = 'rec'): string {
  return sanitizeId(`${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
}

// ---------- Profile ----------
export async function fetchOrCreateProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const payload = {
      uid: user.uid,
      displayName: cap(user.displayName || 'Family Member', 120),
      email: cap(user.email || '', 160),
      phone: '',
      city: '',
      bio: '',
      lastBackupAt: '',
      memberCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return payload as unknown as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'bio' | 'lastBackupAt' | 'memberCount'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) clean.displayName = cap(updates.displayName, 120) || 'Member';
    if (updates.phone !== undefined) clean.phone = cap(updates.phone, 40);
    if (updates.city !== undefined) clean.city = cap(updates.city, 80);
    if (updates.bio !== undefined) clean.bio = cap(updates.bio, 500);
    if (updates.lastBackupAt !== undefined) clean.lastBackupAt = cap(updates.lastBackupAt, 64);
    if (updates.memberCount !== undefined) clean.memberCount = Math.max(0, Math.min(100000, Math.round(updates.memberCount)));
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapMaritalStatus(raw: unknown): FamilyMember['maritalStatus'] | undefined {
  const s = String(raw ?? '').trim();
  if (s === 'Married' || s === 'شادی شدہ') return 'Married';
  if (s === 'Single' || s === 'کنواری') return 'Single';
  if (s === 'Widowed' || s === 'بیوہ') return 'Widowed';
  if (s === 'Second marriage') return 'Second marriage';
  return undefined;
}

function mapOccupation(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (s === 'عام رکن' || s === 'General Member') return 'General Member';
  if (s === 'حافظ قرآن' || s === 'Hafiz Quran') return 'Hafiz Quran';
  if (s === 'عالم دین') return 'Islamic Scholar (Alim)';
  return s;
}

export function normalizeLegacyMember(raw: Record<string, unknown>): Partial<FamilyMember> {
  const ageRaw = raw.age;
  let ageNum: number | undefined;
  if (typeof ageRaw === 'number' && Number.isFinite(ageRaw)) {
    ageNum = Math.max(0, Math.min(150, Math.round(ageRaw)));
  } else if (typeof ageRaw === 'string') {
    const match = ageRaw.trim().match(/^(\d+)/);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n >= 0 && n <= 150) ageNum = n;
    }
  }
  const dob = cap(raw.dob, 20);
  const genderRaw = String(raw.gender ?? '').trim();
  const gender: FamilyMember['gender'] =
    genderRaw === 'Female' || genderRaw === 'Kids' ? genderRaw : 'Male';
  const spouse = cap(raw.spouseName || raw.wife || raw.husband, 120);
  const branch = cap(raw.branch || raw.gaon || raw.familyBranch || raw.permanentAddress, 80);
  const city = cap(raw.residentCity || raw.city, 80);
  const maritalStatus = mapMaritalStatus(raw.maritalStatus ?? raw.shadi);
  return {
    id: raw.id ? sanitizeId(String(raw.id)) : undefined,
    name: cap(raw.name, 120) || 'Unnamed',
    nickname: cap(raw.nickname, 80),
    gender,
    status: String(raw.status ?? '').trim() === 'Death' ? 'Death' : 'Live',
    dob,
    ...(ageNum !== undefined && !dob ? { age: ageNum } : {}),
    bloodGroup: cap(raw.bloodGroup || raw.blood, 10),
    nic: cap(raw.nic, 30),
    education: cap(raw.education, 120),
    occupation: cap(mapOccupation(raw.occupation ?? raw.job), 120),
    fatherName: cap(raw.fatherName || raw.fname, 120),
    motherName: cap(raw.motherName || raw.mother, 120),
    grandfatherName: cap(raw.grandfatherName || raw.grandfather, 120),
    grandmotherName: cap(raw.grandmotherName || raw.grandmother, 120),
    spouseName: spouse,
    relation: cap(raw.relation, 80),
    branch,
    fatherId: cap(raw.fatherId, 128),
    motherId: cap(raw.motherId, 128),
    spouseId: cap(raw.spouseId, 128),
    ...(maritalStatus ? { maritalStatus } : {}),
    marriageDate: cap(raw.marriageDate, 20),
    marriagePlace: cap(raw.marriagePlace, 120),
    phone: cap(raw.phone, 40),
    whatsapp: cap(raw.whatsapp, 40),
    emergencyPhone: cap(raw.emergencyPhone, 40),
    city,
    address: cap(raw.address || raw.permanentAddress, 240),
    deathDate: cap(raw.deathDate, 20),
    deathLocation: cap(raw.deathLocation, 120),
    burialDate: cap(raw.burialDate, 20),
    photoThumb: cap(raw.photoThumb, 39000),
  };
}

// ---------- Members ----------
function toMemberMap(uid: string, member: Partial<FamilyMember> & { id: string }, isCreate: boolean): Record<string, unknown> {
  const gender = member.gender === 'Female' || member.gender === 'Kids' ? member.gender : 'Male';
  const maritalStatus = mapMaritalStatus(member.maritalStatus);
  const data: Record<string, unknown> = {
    name: cap(member.name, 120) || 'Unnamed',
    gender,
    status: member.status === 'Death' ? 'Death' : 'Live',
    nickname: cap(member.nickname, 80),
    dob: cap(member.dob, 20),
    bloodGroup: cap(member.bloodGroup, 10),
    nic: cap(member.nic, 30),
    education: cap(member.education, 120),
    occupation: cap(mapOccupation(member.occupation), 120),
    fatherName: cap(member.fatherName, 120),
    motherName: cap(member.motherName, 120),
    grandfatherName: cap(member.grandfatherName, 120),
    grandmotherName: cap(member.grandmotherName, 120),
    spouseName: cap(member.spouseName, 120),
    relation: cap(member.relation, 80),
    branch: cap(member.branch, 80),
    fatherId: cap(member.fatherId, 128),
    motherId: cap(member.motherId, 128),
    spouseId: cap(member.spouseId, 128),
    marriageDate: cap(member.marriageDate, 20),
    marriagePlace: cap(member.marriagePlace, 120),
    phone: cap(member.phone, 40),
    whatsapp: cap(member.whatsapp, 40),
    emergencyPhone: cap(member.emergencyPhone, 40),
    city: cap(member.city, 80),
    address: cap(member.address, 240),
    deathDate: cap(member.deathDate, 20),
    deathLocation: cap(member.deathLocation, 120),
    burialDate: cap(member.burialDate, 20),
    photoThumb: cap(member.photoThumb, 39000),
    updatedAt: serverTimestamp(),
  };
  if (maritalStatus) {
    data.maritalStatus = maritalStatus;
  } else if (gender !== 'Kids') {
    data.maritalStatus = 'Single';
  }
  if (typeof member.age === 'number' && Number.isFinite(member.age)) {
    data.age = Math.max(0, Math.min(150, Math.round(member.age)));
  }
  if (isCreate) {
    data.id = sanitizeId(member.id);
    data.ownerUid = uid;
    data.createdAt = serverTimestamp();
  }
  return data;
}

export async function listMembers(uid: string): Promise<FamilyMember[]> {
  const path = `users/${uid}/members`;
  try {
    const q = query(collection(db, 'users', uid, 'members'), orderBy('name'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FamilyMember);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMember(uid: string, member: Partial<FamilyMember> & { id?: string }, isEdit: boolean): Promise<string> {
  const id = isEdit && member.id ? sanitizeId(member.id) : generateDocId('mem');
  const path = `users/${uid}/members/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'users', uid, 'members', id), toMemberMap(uid, { ...member, id }, false));
    } else {
      await setDoc(doc(db, 'users', uid, 'members', id), toMemberMap(uid, { ...member, id }, true));
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeMember(uid: string, memberId: string): Promise<void> {
  const path = `users/${uid}/members/${memberId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'members', memberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchImportMembers(uid: string, members: Array<Partial<FamilyMember> | Record<string, unknown>>): Promise<number> {
  const path = `users/${uid}/members`;
  let count = 0;
  try {
    for (let i = 0; i < members.length; i += 400) {
      const batch = writeBatch(db);
      for (const raw of members.slice(i, i + 400)) {
        const m = normalizeLegacyMember(raw as Record<string, unknown>);
        const id = m.id ? sanitizeId(m.id) : generateDocId('imp');
        const ref = doc(db, 'users', uid, 'members', id);
        batch.set(ref, toMemberMap(uid, { ...m, id }, true));
        count++;
      }
      await batch.commit();
    }
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Paginated Generic Helper ----------
export interface PaginatedResult<T> {
  items: T[];
  lastDoc: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

async function listPaginated<T>(
  uid: string,
  subcol: string,
  orderField: string,
  pageSize: number,
  cursor: DocumentSnapshot | null
): Promise<PaginatedResult<T>> {
  const path = `users/${uid}/${subcol}`;
  try {
    const colRef = collection(db, 'users', uid, subcol);
    const q = cursor
      ? query(colRef, orderBy(orderField, 'desc'), startAfter(cursor), limit(pageSize))
      : query(colRef, orderBy(orderField, 'desc'), limit(pageSize));
    const snap = await getDocs(q);
    return {
      items: snap.docs.map((d) => d.data() as T),
      lastDoc: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
      hasMore: snap.docs.length === pageSize,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- Ledger ----------
export const listLedgerPage = (uid: string, cursor: DocumentSnapshot | null = null, pageSize = 20) =>
  listPaginated<LedgerEntry>(uid, 'ledger', 'date', pageSize, cursor);

export async function addLedgerEntry(uid: string, entry: Omit<LedgerEntry, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const id = generateDocId('ldg');
  const path = `users/${uid}/ledger/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'ledger', id), {
      id,
      ownerUid: uid,
      title: cap(entry.title, 120) || 'Entry',
      type: entry.type === 'expense' ? 'expense' : 'income',
      amount: Math.max(0, Math.min(1000000000, Number(entry.amount) || 0)),
      category: cap(entry.category, 60),
      date: cap(entry.date, 20) || new Date().toISOString().slice(0, 10),
      notes: cap(entry.notes, 400),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSubdoc(uid: string, subcol: string, id: string): Promise<void> {
  const path = `users/${uid}/${subcol}/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, subcol, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Notes ----------
export const listNotesPage = (uid: string, cursor: DocumentSnapshot | null = null, pageSize = 20) =>
  listPaginated<FamilyNote>(uid, 'notes', 'date', pageSize, cursor);

export async function addFamilyNote(uid: string, note: { title: string; body: string; date: string }): Promise<string> {
  const id = generateDocId('nte');
  const path = `users/${uid}/notes/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', id), {
      id,
      ownerUid: uid,
      title: cap(note.title, 120) || 'Note',
      body: cap(note.body, 4000),
      date: cap(note.date, 20) || new Date().toISOString().slice(0, 10),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Marriages ----------
export const listMarriagesPage = (uid: string, cursor: DocumentSnapshot | null = null, pageSize = 20) =>
  listPaginated<MarriageRecord>(uid, 'marriages', 'date', pageSize, cursor);

export async function addMarriageRecord(
  uid: string,
  rec: Omit<MarriageRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = generateDocId('mrg');
  const path = `users/${uid}/marriages/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'marriages', id), {
      id,
      ownerUid: uid,
      memberName: cap(rec.memberName, 120),
      spouseName: cap(rec.spouseName, 120),
      date: cap(rec.date, 20) || new Date().toISOString().slice(0, 10),
      marriageType: cap(rec.marriageType, 60),
      place: cap(rec.place, 120),
      registrar: cap(rec.registrar, 120),
      mehr: cap(rec.mehr, 80),
      witnesses: cap(rec.witnesses, 240),
      notes: cap(rec.notes, 600),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Events ----------
export const listEventsPage = (uid: string, cursor: DocumentSnapshot | null = null, pageSize = 20) =>
  listPaginated<FamilyEvent>(uid, 'events', 'date', pageSize, cursor);

export async function addFamilyEvent(
  uid: string,
  ev: Omit<FamilyEvent, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = generateDocId('evt');
  const path = `users/${uid}/events/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'events', id), {
      id,
      ownerUid: uid,
      title: cap(ev.title, 140),
      eventType: cap(ev.eventType, 60),
      date: cap(ev.date, 20) || new Date().toISOString().slice(0, 10),
      time: cap(ev.time, 20),
      place: cap(ev.place, 140),
      notes: cap(ev.notes, 600),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Family Chat ----------
export async function listChatMessages(uid: string): Promise<ChatMessage[]> {
  const path = `users/${uid}/chat`;
  try {
    const q = query(collection(db, 'users', uid, 'chat'), orderBy('createdAt', 'asc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ChatMessage);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendChatMessage(uid: string, room: string, senderName: string, text: string): Promise<string> {
  const id = generateDocId('msg');
  const path = `users/${uid}/chat/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'chat', id), {
      id,
      ownerUid: uid,
      room: cap(room, 60) || 'General',
      senderName: cap(senderName, 120) || 'Member',
      text: cap(text, 1500),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Audit Log ----------
export async function listAuditLogs(uid: string): Promise<AuditLog[]> {
  const path = `users/${uid}/audit`;
  try {
    const q = query(collection(db, 'users', uid, 'audit'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLog);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function logAuditAction(uid: string, action: string, entity: string, summary: string): Promise<void> {
  const id = generateDocId('aud');
  try {
    await setDoc(doc(db, 'users', uid, 'audit', id), {
      id,
      ownerUid: uid,
      action: cap(action, 80),
      entity: cap(entity, 80),
      summary: cap(summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log write skipped:', error);
  }
}

// ---------- Admin Approvals ----------
export async function listApprovalRequests(uid: string): Promise<ApprovalRequest[]> {
  const path = `users/${uid}/approvals`;
  try {
    const q = query(collection(db, 'users', uid, 'approvals'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ApprovalRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addApprovalRequest(uid: string, requesterName: string, summary: string): Promise<void> {
  const id = generateDocId('apr');
  const path = `users/${uid}/approvals/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'approvals', id), {
      id,
      ownerUid: uid,
      requesterName: cap(requesterName, 120),
      summary: cap(summary, 300),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApprovalStatus(
  uid: string,
  requestId: string,
  status: 'approved' | 'rejected' | 'pending'
): Promise<void> {
  const path = `users/${uid}/approvals/${requestId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'approvals', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
