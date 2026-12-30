import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Choice, Field, Screen } from '../components/ui-kit';
import { login, register, resetPassword } from '../context/auth';

export default function Login() {
  const [section, setSection] = useState('Employee');
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const signingUp = isNew;
  const isAdmin = section === 'Admin';

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password || (signingUp && (!name.trim() || !code.trim() || (isAdmin && !adminKey.trim())))) return Alert.alert('Fill in all fields');
    setBusy(true);
    try {
      if (signingUp) await register(name.trim(), email.trim(), password, code.trim(), isAdmin ? adminKey.trim() : undefined);
      else await login(email.trim(), password, section === 'Admin' ? 'admin' : 'employee');
    } catch (e: any) {
      Alert.alert('Could not continue', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="foldingzone">
      <Choice options={['Employee', 'Admin']} value={section} onChange={setSection} />
      {signingUp && isAdmin && <Field placeholder="Admin key" value={adminKey} onChangeText={setAdminKey} autoCapitalize="none" secureTextEntry />}
      {signingUp && <Field placeholder="Company code" value={code} onChangeText={setCode} autoCapitalize="none" />}
      {signingUp && <Field placeholder="Your name" value={name} onChangeText={setName} />}
      <Field placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title={busy ? 'Please wait…' : signingUp ? 'Sign up' : `${section} log in`} onPress={submit} />
      <Button color="#8b95a5" title={isNew ? 'I have an account' : `Create ${section.toLowerCase()} account`} onPress={() => setIsNew(!isNew)} />
      {!isNew && <Button color="#8b95a5" title="Forgot password" onPress={() => {
        if (!email.trim()) return Alert.alert('Enter your email first');
        resetPassword(email.trim()).then(() => Alert.alert('If the account exists, a reset link was sent'), (e) => Alert.alert(e.message));
      }} />}
    </Screen>
  );
}
