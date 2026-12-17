import { Platform } from 'react-native';
import { type Journal, iso } from './model';
export async function shareJournal(data: Journal) {
  const text = JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), journal: data },
    null,
    2,
  );
  const name = 'Ascend-' + iso() + '.json';
  if (Platform.OS === 'web') {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    return;
  }
  const { File, Paths } = await import('expo-file-system');
  const { shareAsync } = await import('expo-sharing');
  const file = new File(Paths.cache, name);
  try {
    file.write(text);
    await shareAsync(file.uri, {
      mimeType: 'application/json',
      UTI: 'public.json',
      dialogTitle: 'Export your Ascend journal',
    });
  } finally {
    if (file.exists) file.delete();
  }
}
