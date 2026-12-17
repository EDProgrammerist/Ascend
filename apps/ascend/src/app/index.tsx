import { useRef, useState } from 'react';
import {
  View,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  useWindowDimensions,
  Alert,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, ChevronLeft, Fingerprint, LockKeyhole } from 'lucide-react-native';
import { Button, Field, IconButton, Msg, Pin, T, Tap } from '@/components/ui';
import { Mascot } from '@/components/mascot';
import { c, dims as d, gap as g, radius as r, s } from '@/components/theme';
import { useApp } from '@/lib/store';
export default function Welcome() {
  const { enter, exists, quick, reset, covered } = useApp();
  const [form, setForm] = useState(false),
    [name, setName] = useState(''),
    [pin, setPin] = useState(''),
    [repeat, setRepeat] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [forgot, setForgot] = useState(false);
  const { top, bottom } = useSafeAreaInsets(),
    { height, width } = useWindowDimensions();
  const intro = !form && !exists;
  const art = Math.min(width, d.width, intro ? height * 0.49 : height * 0.29);
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  async function submit(biometric = false) {
    if (busy) return;
    Keyboard.dismiss();
    if (!exists && !name.trim()) return setError('Enter your first name or a nickname.');
    if (!biometric && !/^\d{6}$/.test(pin)) return setError('Your PIN needs six digits.');
    if (!exists && pin !== repeat) return setError('Those PINs don’t match. Check both entries.');
    setBusy(true);
    setError('');
    try {
      await enter(biometric ? undefined : pin, exists ? undefined : name.trim());
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      setError(
        /^(That PIN|Enter all six|Try again in|Use your PIN|A journal already)/.test(message)
          ? message
          : biometric
            ? 'Biometric unlock unavailable. Use your PIN.'
            : 'Could not access local storage. Check device storage and try again.',
      );
      setPin('');
      setRepeat('');
    } finally {
      setBusy(false);
    }
  }
  function wipe() {
    if (!forgot) {
      setForgot(true);
      setError(
        'There’s no PIN recovery. Starting over permanently deletes this profile, your habits, history and notes.',
      );
      return;
    }
    const run = () => {
      void reset()
        .then(() => {
          setForgot(false);
          setForm(false);
          setName('');
          setRepeat('');
          setError('');
          setPin('');
        })
        .catch(() => setError('Could not reset. Please try again.'));
    };
    const text = 'This will permanently erase all Ascend data on this device.';
    if (Platform.OS === 'web') {
      if (window.confirm(text)) run();
    } else
      Alert.alert('Delete this journal?', text, [
        { text: 'Keep journal', style: 'cancel' },
        { text: 'Delete journal', style: 'destructive', onPress: run },
      ]);
  }
  return (
    <KeyboardAvoidingView
      style={[s.flex, { backgroundColor: c.studio }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardDismissMode="on-drag"
      >
        <View style={{ paddingTop: top + g.sm, alignItems: 'center' }}>
          {form && !exists && (
            <View style={{ position: 'absolute', top: top + g.xs, left: g.page, zIndex: 3 }}>
              <IconButton
                icon={ChevronLeft}
                label="Back to welcome"
                onPress={() => {
                  setForm(false);
                  setPin('');
                  setRepeat('');
                  setError('');
                }}
              />
            </View>
          )}
          <T v={intro ? 'hero' : 'display'} color={c.ink}>
            Ascend
          </T>
          <View style={{ width: '100%', alignItems: 'center', overflow: 'hidden', height: art * 0.94 }}>
            <Mascot size={art} paused={covered} />
          </View>
        </View>
        <View
          style={{
            flexGrow: 1,
            backgroundColor: c.paper,
            borderTopLeftRadius: r.hero,
            borderTopRightRadius: r.hero,
            marginTop: -g.lg,
            paddingHorizontal: g.xl,
            paddingTop: intro ? g.section : g.xl,
            paddingBottom: Math.max(bottom, g.page),
            gap: g.lg,
            justifyContent: intro ? 'space-evenly' : 'flex-start',
          }}
        >
          {intro ? (
            <>
              <View style={{ gap: g.md }}>
                <T v="hero" accessibilityRole="header" style={[s.mid, { lineHeight: 42 }]}>
                  One small habit{'\n'}at a time.
                </T>
                <T color={c.soft} style={[s.mid, { lineHeight: 23 }]}>
                  Choose a routine, check in each day,{'\n'}and see what sticks.
                </T>
              </View>
              <View style={s.column}>
                <Button
                  title="Get started"
                  icon={ArrowRight}
                  onPress={() => {
                    setForm(true);
                    scroll.current?.scrollTo({ y: 0, animated: false });
                  }}
                />
                <View style={[s.row, s.center, { gap: g.sm }]}>
                  <LockKeyhole size={d.tiny} color={c.soft} />
                  <T v="caption" color={c.soft}>
                    Your journal stays on this device
                  </T>
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={s.group}>
                <T v="display" style={s.mid} accessibilityRole="header">
                  {exists ? 'Welcome back' : 'Make it yours'}
                </T>
                <T color={c.soft} style={s.mid}>
                  {exists
                    ? 'Enter your PIN to open your journal.'
                    : 'Choose a name and a PIN you’ll remember. Your PIN can’t be recovered.'}
                </T>
              </View>
              {!exists && (
                <Field
                  title="First name"
                  value={name}
                  onChangeText={setName}
                  placeholder="How should Ascend greet you?"
                  maxLength={28}
                  autoCapitalize="words"
                />
              )}
              <Pin
                title={exists ? 'PIN' : 'Create a PIN'}
                value={pin}
                onChangeText={(v) => {
                  setPin(v.replace(/\D/g, ''));
                  setError('');
                  setForgot(false);
                }}
                onSubmitEditing={() => exists && submit()}
              />
              {!exists && (
                <Pin
                  title="Confirm PIN"
                  value={repeat}
                  onChangeText={(v) => {
                    setRepeat(v.replace(/\D/g, ''));
                    setError('');
                  }}
                  onSubmitEditing={() => submit()}
                />
              )}
              <Msg text={error} />
              <Button
                title={busy ? 'Opening…' : exists ? 'Unlock journal' : 'Create profile'}
                icon={ArrowRight}
                disabled={busy}
                onPress={() => submit()}
              />
              {quick && exists && (
                <Button
                  title="Unlock with biometrics"
                  icon={Fingerprint}
                  variant="soft"
                  disabled={busy}
                  onPress={() => submit(true)}
                />
              )}
              {exists && (
                <Tap onPress={wipe} style={[s.center, { minHeight: d.touch }]}>
                  <T weight="bold" color={forgot ? c.danger : c.soft}>
                    {forgot ? 'Delete journal and start over' : 'Forgot your PIN?'}
                  </T>
                </Tap>
              )}
              {forgot && (
                <Button
                  variant="plain"
                  title="Keep journal"
                  onPress={() => {
                    setError('');
                    setForgot(false);
                  }}
                />
              )}
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
