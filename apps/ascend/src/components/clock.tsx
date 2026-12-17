import { useState } from 'react';
import { Platform, View } from 'react-native';
import Picker from '@react-native-community/datetimepicker';
import { Button } from './ui';
import { timeText } from '@/lib/model';
import { c } from './theme';
export default function Clock({ minutes, set }: { minutes: number; set: (n: number) => void }) {
  const [open, show] = useState(false);
  const time = new Date();
  time.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return (
    <View>
      {Platform.OS === 'android' && (
        <Button title={timeText(minutes)} variant="soft" onPress={() => show(true)} />
      )}
      {(Platform.OS === 'ios' || open) && (
        <Picker
          mode="time"
          themeVariant="light"
          value={time}
          display={Platform.OS === 'ios' ? 'compact' : 'default'}
          accentColor={c.clay}
          onDismiss={() => show(false)}
          onValueChange={(_, date) => {
            show(false);
            set(date.getHours() * 60 + date.getMinutes());
          }}
        />
      )}
    </View>
  );
}
