import { useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useDiary } from '@/lib/store';
import { shareJournal } from '@/lib/export';
import { unlock } from '@/lib/vault';
import { active, latest, schedule, timeText } from '@/lib/model';
import { s, c } from '@/components/theme';
import { Page, Button, T, Field, Pin, Msg, Row } from '@/components/ui';
const modes = {
  pin: 'Change PIN',
  name: 'Edit name',
  export: 'Export journal',
  privacy: 'About your data',
  erase: 'Delete profile',
  reminders: 'Reminders',
};
export default function Settings() {
  const { mode } = useLocalSearchParams<{ mode: keyof typeof modes }>();
  const { data, update, changePin, reset } = useDiary();
  const [name, setName] = useState(data.name),
    [pin, setPin] = useState(''),
    [next, setNext] = useState(''),
    [repeat, confirm] = useState(''),
    [error, warn] = useState(''),
    [busy, wait] = useState(false);
  const reminders = data.habits.filter((h) => active(h) && h.reminder !== null);
  async function save() {
    if (busy) return;
    wait(true);
    warn('');
    try {
      if (mode === 'name') {
        if (!name.trim()) return warn('Enter your name.');
        update((v) => ({ ...v, name: name.trim() }));
      }
      if (mode === 'pin') {
        if (next !== repeat) return warn('Your new PINs don’t match.');
        if (!/^\d{6}$/.test(next)) return warn('Choose a six-digit PIN.');
        await changePin(pin, next);
      }
      if (mode === 'erase') {
        await unlock(pin);
        await reset();
        return;
      }
      if (mode === 'export') await shareJournal(data);
      router.back();
    } catch (e) {
      warn(e instanceof Error ? e.message : 'Could not complete this. Try again.');
    } finally {
      wait(false);
    }
  }
  return (
    <Page title={modes[mode] ?? 'Settings'} back>
      {mode === 'name' && <Field title="First name" value={name} maxLength={28} onChangeText={setName} />}
      {mode === 'pin' && (
        <>
          <Pin title="Current PIN" value={pin} onChangeText={setPin} />
          <Pin title="New PIN" value={next} onChangeText={setNext} />
          <Pin title="Repeat new PIN" value={repeat} onChangeText={confirm} />
          <T color={c.soft}>After changing your PIN, enable biometric unlock again if you use it.</T>
        </>
      )}
      {mode === 'erase' && (
        <>
          <T>
            This permanently deletes your profile, reminders, habits, notes and check-ins on this device.
            Enter your PIN to confirm.
          </T>
          <Pin title="Current PIN" value={pin} onChangeText={setPin} />
        </>
      )}
      {mode === 'export' && (
        <T>
          Your export includes your name, habits, schedules, check-ins and notes in a readable JSON file.
          It excludes your PIN. Anyone with the file can read it, so choose a private location.
        </T>
      )}
      {mode === 'privacy' && (
        <>
          <T v="sub">One profile per device</T>
          <T>
            Your journal is encrypted locally. There is no Ascend server or cloud sync. Clearing app data
            or removing Ascend can erase your journal. Export a readable copy before changing devices.
          </T>
          <T v="sub">Unlocking</T>
          <T>
            Keep your PIN somewhere safe. If you lose access there’s no email reset. Anyone with access to
            biometrics enrolled on this device may open your journal if biometric unlock is on.
          </T>
          <T v="sub">Reminders</T>
          <T>
            Local reminders are optional. They use generic text to keep your habits off the lock screen.
            They repeat even on days you finish early.
          </T>
        </>
      )}
      {mode === 'reminders' && (
        <>
          <T>
            Reminders repeat on the days you choose. Edit a habit to change its time or turn reminders
            off.
          </T>
          <View style={s.group}>
            {reminders.length ? (
              reminders.map((h) => (
                <Row
                  key={h.id}
                  title={h.name}
                  note={schedule(latest(h).days) + ' · ' + timeText(h.reminder!)}
                  onPress={() => router.replace({ pathname: '/edit', params: { id: h.id } })}
                />
              ))
            ) : (
              <T color={c.soft}>No reminders set.</T>
            )}
          </View>
          <Button title="Open device settings" variant="soft" onPress={() => Linking.openSettings()} />
        </>
      )}
      <Msg text={error} />
      {mode !== 'privacy' && mode !== 'reminders' && (
        <Button
          title={
            mode === 'erase'
              ? 'Permanently delete profile'
              : mode === 'export'
                ? 'Export JSON'
                : 'Save changes'
          }
          variant={mode === 'erase' ? 'danger' : 'solid'}
          disabled={busy}
          onPress={save}
        />
      )}
    </Page>
  );
}
