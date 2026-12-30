import { Redirect } from 'expo-router';
import { useAuth } from '../context/auth';

export default function Index() {
  const { profile } = useAuth();
  //if (profile && !auth.currentUser?.emailVerified) return <Redirect href="/verify" />;
  return <Redirect href={profile ? `/${profile.role}` : '/login'} />;
}
