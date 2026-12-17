'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as fbSignOut,
  User,
} from 'firebase/auth';
import { get, onValue, push, ref, serverTimestamp, update } from 'firebase/database';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase';

export interface FamilyMember {
  uid: string;
  name: string;
  role: 'owner' | 'member';
}

export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  members: FamilyMember[];
}

interface AuthContextType {
  /** False until Firebase has reported whether someone is signed in. */
  ready: boolean;
  /** True once we know the person's family (or that they have none). */
  familyReady: boolean;
  /** False when Firebase isn't configured (local-only mode). */
  available: boolean;
  user: User | null;
  household: Household | null;
  isOwner: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  createHousehold: (name: string) => Promise<void>;
  joinHousehold: (code: string) => Promise<void>;
  leaveHousehold: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// No 0/O or 1/I/L, so codes are easy to read out loud or type on a phone.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const makeInviteCode = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
};
export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

const displayName = (user: User) => user.displayName || user.email?.split('@')[0] || 'Family member';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  // undefined = still looking up; null = no family.
  const [lookup, setLookup] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAvailable(false);
      setReady(true);
      return;
    }
    // Local emulator testing only: sign in without the Google popup.
    if (process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === 'true') {
      (window as unknown as { __emulatorSignIn: (name: string, email: string) => Promise<unknown> }).__emulatorSignIn = (
        name,
        email
      ) =>
        signInWithCredential(
          auth,
          GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, name, email_verified: true }))
        );
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
  }, []);

  // Which family the signed-in person belongs to.
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !user) {
      setHouseholdId(null);
      setLookup(null);
      return;
    }
    setLookup(undefined);
    return onValue(
      ref(db, `users/${user.uid}/householdId`),
      (snap) => {
        setHouseholdId(snap.val() ?? null);
        if (!snap.val()) setLookup(null);
      },
      () => setLookup(null)
    );
  }, [user]);

  // The family itself: name, invite code, members.
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !householdId) {
      setHousehold(null);
      return;
    }
    return onValue(
      ref(db, `households/${householdId}`),
      (snap) => {
        const v = snap.val();
        setLookup(householdId);
        if (!v) return setHousehold(null);
        setHousehold({
          id: householdId,
          name: v.name,
          inviteCode: v.inviteCode,
          createdBy: v.createdBy,
          members: Object.entries((v.members ?? {}) as Record<string, { name: string; role: 'owner' | 'member' }>)
            .map(([uid, m]) => ({ uid, name: m.name, role: m.role }))
            .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === 'owner' ? -1 : 1)),
        });
      },
      // Not (or no longer) a member: treat as no family.
      () => {
        setHousehold(null);
        setLookup(null);
      }
    );
  }, [householdId]);

  const signIn = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Sign-in is not set up yet.');
    await signInWithPopup(auth, new GoogleAuthProvider());
  }, []);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) await fbSignOut(auth);
  }, []);

  const createHousehold = useCallback(
    async (name: string) => {
      const db = getFirebaseDb();
      if (!db || !user) throw new Error('Sign in first.');
      const id = push(ref(db, 'households')).key!;
      const inviteCode = makeInviteCode();
      // One atomic write: the family, its invite code, and your link to it.
      await update(ref(db), {
        [`households/${id}`]: {
          name: name.trim().slice(0, 60),
          inviteCode,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          members: { [user.uid]: { name: displayName(user), role: 'owner', inviteCode, joinedAt: serverTimestamp() } },
        },
        [`invites/${inviteCode}`]: { householdId: id },
        [`users/${user.uid}/householdId`]: id,
      });
    },
    [user]
  );

  const joinHousehold = useCallback(
    async (rawCode: string) => {
      const db = getFirebaseDb();
      if (!db || !user) throw new Error('Sign in first.');
      const code = normalizeCode(rawCode);
      const snap = await get(ref(db, `invites/${code}/householdId`));
      const id = snap.val() as string | null;
      if (!id) throw new Error("That invite code didn't match a family. Check it and try again.");
      await update(ref(db), {
        [`households/${id}/members/${user.uid}`]: {
          name: displayName(user),
          role: 'member',
          inviteCode: code,
          joinedAt: serverTimestamp(),
        },
        [`users/${user.uid}/householdId`]: id,
      });
    },
    [user]
  );

  const leaveHousehold = useCallback(async () => {
    const db = getFirebaseDb();
    if (!db || !user || !householdId) return;
    await update(ref(db), {
      [`households/${householdId}/members/${user.uid}`]: null,
      [`users/${user.uid}/householdId`]: null,
    });
  }, [user, householdId]);

  const familyReady = ready && (!user || lookup !== undefined);
  const isOwner = Boolean(user && household?.members.some((m) => m.uid === user.uid && m.role === 'owner'));

  return (
    <AuthContext.Provider
      value={{ ready, familyReady, available, user, household, isOwner, signIn, signOut, createHousehold, joinHousehold, leaveHousehold }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
