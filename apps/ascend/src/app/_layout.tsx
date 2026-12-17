import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Splash from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { useReducedMotion } from 'react-native-reanimated';
import { JournalProvider, useApp } from '@/lib/store';
import { c, s, dims, gap } from '@/components/theme';
import { Tap, T } from '@/components/ui';
void Splash.preventAutoHideAsync().catch(() => {});
function Root() {
  const [fonts, err] = useFonts({
    NunitoMedium: Nunito_500Medium,
    NunitoBold: Nunito_700Bold,
    NunitoExtra: Nunito_800ExtraBold,
    Fredoka: Fredoka_600SemiBold,
  });
  const reduced = useReducedMotion();
  const { ready, data, problem, update, covered } = useApp();
  useEffect(() => {
    if (ready && (fonts || err)) void Splash.hideAsync();
  }, [ready, fonts, err]);
  if (!ready || (!fonts && !err)) return null;
  return (
    <View style={[s.flex, { alignItems: 'center', backgroundColor: c.backdrop }]}>
      <View style={[s.page, { width: '100%', maxWidth: dims.width }]}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,

            contentStyle: { backgroundColor: c.paper },
            animation: reduced ? 'fade' : 'default',
          }}
        >
          <Stack.Protected guard={!data}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
          </Stack.Protected>
          <Stack.Protected guard={!!data && !data.onboarded}>
            <Stack.Screen name="start" options={{ animation: 'fade' }} />
          </Stack.Protected>
          <Stack.Protected guard={!!data?.onboarded}>
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="edit" options={{ presentation: 'modal' }} />
            <Stack.Screen name="habit" />
            <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
          </Stack.Protected>
        </Stack>
        {!!problem && (
          <Tap
            style={{
              position: 'absolute',
              bottom: 100,
              backgroundColor: c.ink,
              left: gap.page,
              right: gap.page,
              padding: gap.lg,
              borderRadius: gap.lg,
            }}
            onPress={() => update((a) => a, true)}
          >
            <T color={c.white}>{problem}</T>
          </Tap>
        )}
        {covered && <View style={{ position: 'absolute', inset: 0, backgroundColor: c.paper }} />}
      </View>
    </View>
  );
}
export default function Layout() {
  return (
    <JournalProvider>
      <Root />
    </JournalProvider>
  );
}
