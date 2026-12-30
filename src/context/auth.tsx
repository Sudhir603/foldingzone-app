import { createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { auth } from '../firebaseConfig';
import { db } from '../services/entries';

export type Profile = { uid: string; name: string; code: string; role: 'employee' | 'admin' };
const Context = createContext<{ profile: Profile | null; loading: boolean }>({ profile: null, loading: true });
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stop = () => {};
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stop();
      if (!user) { setProfile(null); setLoading(false); return; }
      stop = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        setProfile(snap.exists() ? ({ uid: user.uid, ...snap.data() } as Profile) : null);
        setLoading(false);
      }, () => setLoading(false));
    });
    return () => { stop(); stopAuth(); };
  }, []);

  return <Context.Provider value={{ profile, loading }}>{children}</Context.Provider>;
}

export async function login(email: string, password: string, role: Profile['role']) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, 'users', user.uid));
  if (snap.data()?.role !== role) {
    await signOut(auth);
    throw new Error(snap.exists() ? `This account is not an ${role} account.` : 'Please sign up with the company code first.');
  }
}

export async function register(name: string, email: string, password: string, code: string, adminKey?: string) {
  let user;
  try {
    user = (await createUserWithEmailAndPassword(auth, email, password)).user;
  } catch (e: any) {
    if (e.code !== 'auth/email-already-in-use') throw e;
    user = (await signInWithEmailAndPassword(auth, email, password)).user;
  }
  if ((await getDoc(doc(db, 'users', user.uid))).exists()) return;
  try {
    await setDoc(doc(db, 'users', user.uid), adminKey ? { name, code, role: 'admin', adminKey } : { name, code, role: 'employee' });
  } catch {
    await signOut(auth);
    throw new Error(adminKey ? 'Wrong company code or admin key.' : 'Wrong company code.');
  }
  await sendEmailVerification(user);
}

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);
