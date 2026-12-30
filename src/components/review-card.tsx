import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { approveEntry, cancelEntry, Entry, formatTime, getRate } from '../services/entries';
import { Button, Card, Field, Label } from './ui-kit';

export default function ReviewCard({ entry }: { entry: Entry }) {
  const [rate, setRate] = useState('');

  useEffect(() => {
    getRate(entry.uid, entry.type, entry.item).then((r) => setRate(r ? String(r) : ''));
  }, [entry.uid, entry.type, entry.item]);

  const fail = (e: any) => Alert.alert(e.message);
  const accept = () => {
    if (!(Number(rate) > 0)) return Alert.alert('Enter the rate');
    approveEntry(entry, Number(rate)).catch(fail);
  };

  return (
    <Card>
      <Label>{entry.name} · {formatTime(entry.createdAt)}</Label>
      <Label>{entry.type}: {entry.item} · {entry.pcs} pcs</Label>
      <Field value={rate} onChangeText={setRate} placeholder="Rate per pc (₹)" keyboardType="decimal-pad" />
      <Button title="Accept" color="#15803d" onPress={accept} />
      <Button title="Reject" color="#b91c1c" onPress={() => cancelEntry(entry.id).catch(fail)} />
    </Card>
  );
}
