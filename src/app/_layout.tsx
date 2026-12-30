import { Stack } from 'expo-router';
import { onIdTokenChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '../context/auth';
import { auth } from '../firebaseConfig';

function Routes() {
  const { profile, loading } = useAuth();
  const [verified, setVerified] = useState(false);
  useEffect(() => onIdTokenChanged(auth, (u) => setVerified(!!u)), []);
  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!!profile && !verified}>
        <Stack.Screen name="verify" />
      </Stack.Protected>
      <Stack.Protected guard={!profile}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={verified && profile?.role === 'employee'}>
        <Stack.Screen name="employee" />
      </Stack.Protected>
      <Stack.Protected guard={verified && profile?.role === 'admin'}>
        <Stack.Screen name="admin" />
        <Stack.Screen name="report" />
        <Stack.Screen name="rates" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return <AuthProvider><Routes /></AuthProvider>;
}
