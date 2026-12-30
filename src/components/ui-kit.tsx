import { ReactNode, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const Screen = ({ title, children }: { title: string; children: ReactNode }) => (
  <SafeAreaView style={s.screen}>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>{title}</Text>
      {children}
    </ScrollView>
  </SafeAreaView>
);

export const Card = ({ children }: { children: ReactNode }) => <View style={s.card}>{children}</View>;
export const Label = ({ children }: { children: ReactNode }) => <Text style={s.label}>{children}</Text>;
export const Field = (p: TextInputProps) => <TextInput placeholderTextColor="#667" style={s.field} {...p} />;

export const Button = ({ title, onPress, color = '#1d4ed8' }: { title: string; onPress: () => void; color?: string }) => (
  <Pressable style={[s.button, { backgroundColor: color }]} onPress={onPress}>
    <Text style={s.buttonText}>{title}</Text>
  </Pressable>
);

export const Choice = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
  <View style={s.row}>
    {options.map((o) => (
      <View key={o} style={{ flex: 1 }}>
        <Button title={o} color={o === value ? '#14213d' : '#8b95a5'} onPress={() => onChange(o)} />
      </View>
    ))}
  </View>
);

export function Dropdown({ options, value, onChange, placeholder }: { options: string[]; value: string; onChange: (v: string) => void; placeholder: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable style={s.field} onPress={() => setOpen(true)}><Text style={s.label}>{value || placeholder} ▾</Text></Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Screen title={placeholder}>
          {options.map((o) => <Button key={o} title={o} onPress={() => { onChange(o); setOpen(false); }} />)}
          <Button title="Close" color="#8b95a5" onPress={() => setOpen(false)} />
        </Screen>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f4f7' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#14213d' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 10 },
  label: { fontSize: 16, color: '#14213d' },
  field: { borderWidth: 1, borderColor: '#c5ced8', borderRadius: 8, padding: 12, color: '#000', backgroundColor: '#fff' },
  button: { borderRadius: 8, padding: 13, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
});
