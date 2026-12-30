import { router } from 'expo-router';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import ReviewCard from '../components/review-card';
import { Button, Label, Screen } from '../components/ui-kit';
import { logout, useAuth } from '../context/auth';
import { db, Entry } from '../services/entries';

export default function Admin() {
  const { profile } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() =>
    onSnapshot(query(collection(db, 'entries'), where('code', '==', profile!.code), where('status', '==', 'pending')),
      (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Entry)),
      (e) => Alert.alert(e.message)), [profile?.code]);

  return (
    <Screen title={`Requests · ${profile?.code}`}>
      <Button title="Items and worker rates" onPress={() => router.push('/rates')} />
      <Button title="Monthly report" onPress={() => router.push('/report')} />
      {entries.length === 0 && <Label>No pending requests.</Label>}
      {entries.map((e) => <ReviewCard key={e.id} entry={e} />)}
      <Button title="Log out" color="#8b95a5" onPress={logout} />
    </Screen>
  );
}
