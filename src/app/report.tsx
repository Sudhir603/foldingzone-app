import { router } from 'expo-router';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Label, Screen } from '../components/ui-kit';
import { useAuth } from '../context/auth';
import { db, formatTime, monthKey } from '../services/entries';

export default function Report() {
  const { profile } = useAuth();
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<any[]>([]);
  const now = new Date();
  const month = monthKey(new Date(now.getFullYear(), now.getMonth() + offset, 1));

  useEffect(() => {
    setRows([]);
    return onSnapshot(query(collection(db, 'payroll'), where('code', '==', profile!.code), where('month', '==', month)),
      (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (e) => Alert.alert(e.message));
  }, [month, profile?.code]);

  const total = (list: any[], key: string) => list.reduce((sum, r) => sum + r[key], 0);
  const workers = [...new Set(rows.map((r) => r.uid))].map((uid) => rows.filter((r) => r.uid === uid));

  return (
    <Screen title={`Report ${month}`}>
      <Button title="Previous month" onPress={() => setOffset(offset - 1)} />
      {offset < 0 && <Button title="Next month" onPress={() => setOffset(offset + 1)} />}
      <Card>
        <Label>Total: {total(rows, 'pcs')} pcs · ₹{total(rows, 'amount').toFixed(2)}</Label>
      </Card>
      {workers.map((list) => (
        <Card key={list[0].uid}>
          <Label>{list[0].name}: {total(list, 'pcs')} pcs · ₹{total(list, 'amount').toFixed(2)}</Label>
          {list.map((r) => (
            <Label key={r.id}>
              {formatTime(r.createdAt)}{'\n'}{r.type} {r.item}: {r.pcs} × ₹{r.rate} = ₹{r.amount.toFixed(2)}
            </Label>
          ))}
        </Card>
      ))}
      <Button title="Back" color="#8b95a5" onPress={() => router.back()} />
    </Screen>
  );
}
