import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Choice, Dropdown, Field, Label, Screen } from '../components/ui-kit';
import { logout, useAuth } from '../context/auth';
import { db, Entry, formatTime, submitEntry, updateEntry, useList, WORK_TYPES } from '../services/entries';

export default function Employee() {
  const { profile } = useAuth();
  const [type, setType] = useState(WORK_TYPES[0]);
  const [item, setItem] = useState('');
  const [pcs, setPcs] = useState('');
  const [editId, setEditId] = useState('');
  const items = useList<{ name: string }>('items', profile?.code).map((i) => i.name).sort();
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    if (!profile) return;
    return onSnapshot(query(collection(db, 'entries'), where('uid', '==', profile.uid)), (snap) =>
      setEntries(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Entry)
          .sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity))
      ), (e) => Alert.alert(e.message));
  }, [profile?.uid]);

  const send = () => {
    if (!item.trim() || !Number.isInteger(Number(pcs)) || Number(pcs) <= 0) return Alert.alert('Enter item and pcs');
    (editId ? updateEntry(editId, item, Number(pcs))
      : submitEntry({ code: profile!.code, uid: profile!.uid, name: profile!.name, type, item, pcs: Number(pcs) }))
      .catch((e) => Alert.alert(e.message));
    setItem('');
    setPcs('');
    setEditId('');
  };

  return (
    <Screen title={`Hello, ${profile?.name}`}>
      <Card>
        {!editId && <Choice options={WORK_TYPES} value={type} onChange={setType} />}
        <Dropdown placeholder="Select item" options={items} value={item} onChange={setItem} />
        <Field placeholder="Pcs" value={pcs} onChangeText={setPcs} keyboardType="number-pad" />
        <Button title={editId ? 'Save changes' : 'Send to admin'} onPress={send} />
      </Card>
      {entries.map((e) => (
        <Card key={e.id}>
          <Label>{e.type}: {e.item} · {e.pcs} pcs</Label>
          <Label>{formatTime(e.createdAt)} · {e.status.toUpperCase()}</Label>
          {e.status === 'pending' && <Button title="Edit" onPress={() => { setEditId(e.id); setItem(e.item); setPcs(String(e.pcs)); }} />}
        </Card>
      ))}
      <Button title="Log out" color="#8b95a5" onPress={logout} />
    </Screen>
  );
}
