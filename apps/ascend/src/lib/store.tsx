import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { type Journal, type Habit, iso, fresh } from './model';
import * as Vault from './vault';
import { reconcile } from './alerts';
type Session = { key: Vault.Key; data: Journal };
function useJournal() {
  const [ready, setReady] = useState(false),
    [exists, setExists] = useState(false),
    [quick, setQuickState] = useState(false);
  const [session, setSession] = useState<Session | null>(null),
    [today, setToday] = useState(iso()),
    [problem, setProblem] = useState('');
  const current = useRef<Session | null>(null);
  const queue = useRef(Promise.resolve()),
    hidden = useRef(0),
    [covered, setCovered] = useState(false);
  const changed = useRef(0);
  const data = session?.data;
  function lock() {
    current.current = null;
    setSession(null);
    setProblem('');
  }
  useEffect(() => {
    Promise.all([Vault.exists(), Vault.quickEnabled()])
      .then(([v, b]) => {
        setExists(v);
        setQuickState(b);
        setReady(true);
      })
      .catch(() => {
        setProblem('Could not open storage. Restart Ascend.');
        setReady(true);
      });
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        hidden.current = Date.now();
        setCovered(true);
      }
      if (state === 'active') {
        if (hidden.current && Date.now() - hidden.current >= 60000) lock();
        hidden.current = 0;
        setCovered(false);
        setToday(iso());
      }
    });
    const interval = setInterval(() => setToday(iso()), 20000);
    return () => {
      sub.remove();
      clearInterval(interval);
    };
  }, []);
  function feedback(success = false) {
    if (!current.current?.data.haptics || Platform.OS === 'web') return;
    void (
      success
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.selectionAsync()
    ).catch(() => {});
  }
  function show(s: Session) {
    current.current = s;
    setSession(s);
    setExists(true);
    setProblem('');
  }
  async function enter(pin?: string, name?: string) {
    await queue.current;
    if (name && pin) {
      const d = fresh(name);
      show({ data: d, key: await Vault.createVault(pin, d) });
      setQuickState(false);
    } else {
      const s = await Vault.unlock(pin);
      show(s);
      queue.current = queue.current
        .then(() => reconcile(s.data.habits))
        .catch(() => setProblem('Check reminder permissions in device settings.'));
    }
    feedback(true);
  }
  function update(change: (d: Journal) => Journal, sync = false) {
    const s = current.current;
    if (!s) return;
    const next = change(s.data);
    const rev = ++changed.current;
    show({ ...s, data: next });
    queue.current = queue.current
      .then(async () => {
        await Vault.save(next, s.key);
        if (sync)
          await reconcile(next.habits).catch((e) =>
            setProblem(e instanceof Error ? e.message : 'Unable to update reminders.'),
          );
      })
      .catch(() => {
        if (rev === changed.current)
          setProblem('Changes could not be saved. Check free space and tap to retry.');
      });
  }
  function edit(id: string, fn: (h: Habit) => Habit, sync = false) {
    update((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? fn(h) : h)) }), sync);
  }
  async function changePin(old: string, pin: string) {
    await queue.current;
    const s = current.current;
    if (!s) return;
    const key = await Vault.rekey(old, pin, s.data);
    setQuickState(false);
    if (current.current) show({ ...s, key });
  }
  async function toggleQuick() {
    if (!current.current) return;
    await Vault.setQuick(current.current.key, !quick);
    setQuickState(!quick);
  }
  async function reset() {
    await queue.current;
    await reconcile([]);
    await Vault.erase();
    setExists(false);
    setQuickState(false);
    lock();
  }
  return {
    ready,
    exists,
    quick,
    covered,
    today,
    problem,
    data,
    enter,
    lock,
    update,
    edit,
    toggleQuick,
    reset,
    feedback,
    changePin,
  };
}
const Context = createContext<ReturnType<typeof useJournal> | null>(null);
export function JournalProvider({ children }: PropsWithChildren) {
  return <Context.Provider value={useJournal()}>{children}</Context.Provider>;
}
export function useApp() {
  const s = useContext(Context);
  if (!s) throw Error('Missing JournalProvider');
  return s;
}
export function useDiary() {
  const s = useApp();
  return { ...s, data: s.data ?? fresh('') };
}
