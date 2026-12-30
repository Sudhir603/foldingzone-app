import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Choice, Dropdown, Field, Label, Screen } from '../components/ui-kit';
import { useAuth } from '../context/auth';
import { addItem, getRate, removeItem, saveRate, useList, WORK_TYPES } from '../services/entries';

export default function Rates() {
  const code = useAuth().profile!.code;
  const items = useList<{ name: string }>('items', code);
  const workers = useList<{ name: string; role: string }>('users', code).filter((u) => u.role === 'employee');
  const [newItem, setNewItem] = useState('');
  const [worker, setWorker] = useState('');
  const [type, setType] = useState(WORK_TYPES[0]);
  const [item, setItem] = useState('');
  const [rate, setRate] = useState('');
  const label = (w: { id: string; name: string }) => `${w.name} (${w.id.slice(0, 4)})`;
  const uid = workers.find((w) => label(w) === worker)?.id;

  useEffect(() => {
    setRate('');
    if (uid && item) getRate(uid, type, item).then((r) => setRate(r ? String(r) : ''));
  }, [uid, type, item]);

  const fail = (e: any) => Alert.alert(e.message);
  const save = () => {
    if (!uid || !item || !(Number(rate) > 0)) return Alert.alert('Select worker, item and rate');
    saveRate(uid, type, item, Number(rate), code).then(() => Alert.alert('Rate saved'), fail);
  };

  return (
    <Screen title="Items and rates">
      <Card>
        <Label>Worker rate (₹ per pc)</Label>
        <Dropdown placeholder="Select worker" options={workers.map(label)} value={worker} onChange={setWorker} />
        <Choice options={WORK_TYPES} value={type} onChange={setType} />
        <Dropdown placeholder="Select item" options={items.map((i) => i.name)} value={item} onChange={setItem} />
        <Field placeholder="Rate" value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
        <Button title="Save rate" onPress={save} />
      </Card>
      <Card>
        <Field placeholder="New item name" value={newItem} onChangeText={setNewItem} />
        <Button title="Add item" onPress={() => { if (newItem.trim()) { addItem(newItem.trim(), code).catch(fail); setNewItem(''); } }} />
        {items.map((i) => <Button key={i.id} title={`Remove ${i.name}`} color="#b91c1c" onPress={() => removeItem(i.id).catch(fail)} />)}
      </Card>
      <Button title="Back" color="#8b95a5" onPress={() => router.back()} />
    </Screen>
  );
}
