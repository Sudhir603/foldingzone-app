import { sendEmailVerification } from 'firebase/auth';
import { Alert } from 'react-native';
import { Button, Label, Screen } from '../components/ui-kit';
import { logout } from '../context/auth';
import { auth } from '../firebaseConfig';

export default function Verify() {
  const show = (e: any) => Alert.alert(e.message);
  const check = async () => {
    await auth.currentUser?.reload();
    await auth.currentUser?.getIdToken(true);
    if (!auth.currentUser?.emailVerified) Alert.alert('Not verified yet');
  };
  return (
    <Screen title="Verify your email">
      <Label>Open the link sent to {auth.currentUser?.email}. Check spam too.</Label>
      <Button title="I have verified" onPress={() => check().catch(show)} />
      <Button title="Send link" onPress={() => sendEmailVerification(auth.currentUser!).then(() => Alert.alert('Sent'), show)} />
      <Button title="Log out" color="#8b95a5" onPress={logout} />
    </Screen>
  );
}
