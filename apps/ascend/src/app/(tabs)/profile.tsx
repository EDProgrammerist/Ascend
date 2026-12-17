import { useState } from 'react';
import { View, Image, Platform, Switch } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  Fingerprint,
  LockKeyhole,
  Download,
  UserRound,
  Trash2,
  KeyRound,
  Vibrate,
  ShieldCheck,
} from 'lucide-react-native';
import { useDiary } from '@/lib/store';
import { active } from '@/lib/model';
import { s, c, gap as g, dims as d } from '@/components/theme';
import { Button, Page, T, Row, heart, Msg } from '@/components/ui';
export default function Profile() {
  const { data, lock, update, toggleQuick, quick, feedback } = useDiary();
  const [error, warn] = useState('');
  const count = data.habits.filter((h) => active(h) && h.reminder !== null).length;
  function open(mode: string) {
    router.push({ pathname: '/settings', params: { mode } });
  }
  async function bio() {
    warn('');
    try {
      await toggleQuick();
    } catch (e) {
      warn(e instanceof Error ? e.message : 'Biometrics unavailable.');
    }
  }
  return (
    <Page title="Profile" tab>
      <View style={s.row}>
        <Image source={heart} style={{ width: d.tab + g.lg, height: d.tab + g.lg }} />
        <View style={s.flex}>
          <T v="section">{data.name}</T>
          <T color={c.soft}>Personal journal</T>
        </View>
      </View>
      <View style={s.group}>
        <Row title="Edit name" icon={UserRound} onPress={() => open('name')} />
        {Platform.OS !== 'web' && (
          <>
            <Row
              title="Reminders"
              note={
                count
                  ? count + (count === 1 ? ' habit with a reminder' : ' habits with reminders')
                  : 'No reminders set'
              }
              icon={Bell}
              onPress={() => open('reminders')}
            />
            <Row
              icon={Vibrate}
              title="Haptic feedback"
              checked={data.haptics}
              onPress={() => {
                update((v) => ({ ...v, haptics: !v.haptics }));
                feedback();
              }}
              extra={<Switch pointerEvents="none" value={data.haptics} trackColor={{ true: c.clay }} />}
            />
          </>
        )}
      </View>
      <View style={s.line} />
      <View style={s.group}>
        <T v="sub">Privacy</T>
        <T v="small" color={c.soft}>
          Your journal locks after one minute away. Your data stays on this device.
        </T>
        <Row title="Change PIN" icon={KeyRound} onPress={() => open('pin')} />
        {Platform.OS !== 'web' && (
          <Row
            title="Biometric unlock"
            checked={quick}
            icon={Fingerprint}
            onPress={bio}
            extra={<Switch pointerEvents="none" value={quick} trackColor={{ true: c.clay }} />}
          />
        )}
        <Msg text={error} />
        <Button title="Lock journal" icon={LockKeyhole} onPress={lock} />
      </View>
      <View style={s.group}>
        <Row icon={Download} title="Export journal" onPress={() => open('export')} />
        <Row icon={ShieldCheck} title="About your data" onPress={() => open('privacy')} />
        <Row danger icon={Trash2} title="Delete profile" onPress={() => open('erase')} />
      </View>
      <T v="caption" color={c.soft} style={s.mid}>
        Ascend · 1.0
      </T>
    </Page>
  );
}
