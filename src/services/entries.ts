import { addDoc, deleteDoc, collection, doc, getDoc, getFirestore, serverTimestamp, writeBatch, updateDoc, setDoc, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { auth } from '../firebaseConfig';

export const db = getFirestore(auth.app);
export const WORK_TYPES = ['Folding', 'Cutting'];
export type Entry = {
  id: string; uid: string; name: string; type: string; item: string;
  pcs: number; status: string; code: string; createdAt: any;
};

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const formatTime = (t: any) => (t ? t.toDate().toLocaleString() : 'Saving…');
export const rateRef = (uid: string, type: string, item: string) =>
  doc(db, 'rates', `${uid}_${type}_${item.trim().toLowerCase()}`.replaceAll('/', '-'));
export const saveRate = (uid: string, type: string, item: string, rate: number, code: string) => setDoc(rateRef(uid, type, item), { rate, code });
export const updateEntry = (id: string, item: string, pcs: number) => updateDoc(doc(db, 'entries', id), { item, pcs });
export const addItem = (name: string, code: string) => addDoc(collection(db, 'items'), { name, code });
export const removeItem = (id: string) => deleteDoc(doc(db, 'items', id));

export function useList<T = any>(name: string, code = '') {
  const [list, setList] = useState<(T & { id: string })[]>([]);
  useEffect(() => onSnapshot(query(collection(db, name), where('code', '==', code)),
    (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() }) as T & { id: string })),
    (e) => Alert.alert(e.message)), [name, code]);
  return list;
}

export const submitEntry = (data: { code: string; uid: string; name: string; type: string; item: string; pcs: number }) =>
  addDoc(collection(db, 'entries'), { ...data, status: 'pending', createdAt: serverTimestamp() });

export const getRate = async (uid: string, type: string, item: string) => (await getDoc(rateRef(uid, type, item))).data()?.rate;

export function approveEntry(e: Entry, rate: number) {
  const batch = writeBatch(db);
  const changes = { type: e.type, item: e.item, pcs: e.pcs };
  batch.update(doc(db, 'entries', e.id), { ...changes, status: 'accepted' });
  batch.set(doc(db, 'payroll', e.id), {
    ...changes, code: e.code, uid: e.uid, name: e.name, rate, amount: e.pcs * rate,
    createdAt: e.createdAt, month: monthKey(e.createdAt.toDate()),
  });
  batch.set(rateRef(e.uid, e.type, e.item), { rate, code: e.code });
  return batch.commit();
}

export const cancelEntry = (id: string) => updateDoc(doc(db, 'entries', id), { status: 'cancelled' });
