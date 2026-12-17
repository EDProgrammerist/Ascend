import React, { useState, type ReactNode } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  Image,
  type TextProps,
  type PressableProps,
  type TextInputProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { useReducedMotion, cubicBezier } from 'react-native-reanimated';
import {
  Droplets,
  Footprints,
  BookOpen,
  Flower2,
  PersonStanding,
  NotebookPen,
  Timer,
  Phone,
  Heart,
  Moon,
  Dumbbell,
  Music,
  Coffee,
  Sun,
  Sprout,
  Bike,
  Brush,
  Apple,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react-native';
import { c, s, gap as g, radius as r, fonts, size, dims as d, tones } from './theme';
import { type Habit } from '@/lib/model';
export const icons = [
  Droplets,
  Footprints,
  BookOpen,
  Flower2,
  PersonStanding,
  NotebookPen,
  Timer,
  Phone,
  Heart,
  Moon,
  Dumbbell,
  Music,
  Coffee,
  Sun,
  Sprout,
  Bike,
  Brush,
  Apple,
];
export const iconNames = [
  'Water',
  'Walk',
  'Read',
  'Meditate',
  'Stretch',
  'Journal',
  'Focus',
  'Phone',
  'Heart',
  'Sleep',
  'Strength',
  'Music',
  'Coffee',
  'Sunrise',
  'Plant',
  'Bike',
  'Art',
  'Fruit',
];
export const toneNames = ['Blush', 'Honey', 'Sage', 'Sky', 'Lilac', 'Cocoa'];
export const heart = require('../../assets/heart.png');
export function T({
  v = 'body',
  color = c.ink,
  weight,
  style,
  ...props
}: TextProps & { v?: keyof typeof size; color?: string; weight?: keyof typeof fonts }) {
  const big = size[v] >= size.section;
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={[
        {
          fontSize: size[v],
          fontFamily:
            fonts[weight ?? (big ? 'title' : v === 'label' || v === 'sub' ? 'heavy' : 'regular')],
          color,
          letterSpacing: big ? -0.6 : -0.15,
          includeFontPadding: false,
        },
        style,
      ]}
      {...props}
    />
  );
}
const AnimatedPress = Animated.createAnimatedComponent(Pressable);
const motion = {
  transitionProperty: ['opacity', 'transform'],
  transitionDuration: 120,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} as const;
export function Tap({
  label,
  style,
  disabled,
  ...props
}: Omit<PressableProps, 'style'> & { label?: string; style?: StyleProp<ViewStyle> }) {
  const [on, set] = useState(false),
    reduced = useReducedMotion();
  return (
    <AnimatedPress
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={2}
      onPressIn={() => set(true)}
      onPressOut={() => set(false)}
      style={[
        style,
        motion,
        { opacity: disabled ? 0.45 : on ? 0.75 : 1, transform: [{ scale: on && !reduced ? 0.97 : 1 }] },
      ]}
      {...props}
    />
  );
}
export function IconButton({
  icon: Icon,
  label,
  onPress,
  fill = c.white,
  color = c.ink,
  disabled = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  fill?: string;
  color?: string;
  disabled?: boolean;
}) {
  return (
    <Tap
      label={label}
      disabled={disabled}
      onPress={onPress}
      style={[s.circle, { backgroundColor: fill }]}
    >
      <Icon size={d.icon} color={color} strokeWidth={2} />
    </Tap>
  );
}
export function Button({
  title,
  onPress,
  variant = 'solid',
  icon: Icon,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'solid' | 'soft' | 'plain' | 'danger';
  icon?: LucideIcon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const color = variant === 'solid' ? c.white : variant === 'danger' ? c.danger : c.ink;
  return (
    <Tap
      label={title}
      onPress={onPress}
      disabled={disabled}
      style={[
        s.row,
        s.center,
        {
          borderRadius: r.md,
          backgroundColor:
            variant === 'solid'
              ? c.ink
              : variant === 'plain'
                ? 'transparent'
                : variant === 'danger'
                  ? c.pink
                  : c.sand,
          minHeight: variant === 'plain' ? d.touch : d.button,
          paddingHorizontal: g.lg,
          paddingVertical: g.sm,
        },
        style,
      ]}
    >
      <T v="label" color={color} style={[s.mid, { flexShrink: 1 }]}>
        {title}
      </T>
      {Icon && <Icon size={d.icon} color={color} />}
    </Tap>
  );
}
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Tap
      label={label}
      accessibilityState={{ selected }}
      style={[s.tag, selected && { backgroundColor: c.ink, borderColor: c.ink }]}
      onPress={onPress}
    >
      <T weight="heavy" v="small" color={selected ? c.white : c.soft}>
        {label}
      </T>
    </Tap>
  );
}
export function Field({ title, style, ...props }: TextInputProps & { title?: string }) {
  return (
    <View style={s.group}>
      {!!title && (
        <T weight="heavy" v="small">
          {title}
        </T>
      )}
      <TextInput
        accessibilityLabel={title}
        placeholderTextColor={c.soft}
        selectionColor={c.clay}
        maxFontSizeMultiplier={1.45}
        style={[s.field, style]}
        {...props}
      />
    </View>
  );
}
export function Pin(props: TextInputProps & { title: string }) {
  return (
    <Field
      keyboardType="number-pad"
      secureTextEntry
      maxLength={6}
      autoCapitalize="none"
      autoCorrect={false}
      placeholder="6 digits"
      {...props}
    />
  );
}
export function Msg({ text }: { text: string }) {
  return text ? (
    <T accessibilityLiveRegion="polite" weight="bold" color={c.danger} v="small">
      {text}
    </T>
  ) : null;
}
export function Row({
  icon: Icon,
  title,
  note,
  onPress,
  extra,
  danger,
  checked,
}: {
  icon?: LucideIcon;
  title: string;
  note?: string;
  onPress: () => void;
  extra?: ReactNode;
  danger?: boolean;
  checked?: boolean;
}) {
  const color = danger ? c.danger : c.ink;
  return (
    <Tap
      accessibilityRole={checked === undefined ? 'button' : 'switch'}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={[s.row, { minHeight: d.button, paddingVertical: g.sm }]}
    >
      {Icon && <Icon color={color} size={d.icon} />}
      <View style={s.flex}>
        <T color={color} weight="heavy">
          {title}
        </T>
        {!!note && (
          <T color={c.soft} v="small">
            {note}
          </T>
        )}
      </View>
      {extra ?? <ChevronRight color={c.soft} size={d.small} />}
    </Tap>
  );
}
export function Tile({ item, small = false }: { item: Pick<Habit, 'icon' | 'tone'>; small?: boolean }) {
  const Icon = icons[item.icon],
    [bg, fg] = tones[item.tone];
  return (
    <View
      style={[
        s.circle,
        { backgroundColor: bg, borderRadius: r.md },
        !small && { width: d.avatar, height: d.avatar },
      ]}
    >
      <Icon size={small ? d.icon : d.large} color={fg} strokeWidth={2} />
    </View>
  );
}
export function Tick({ checked, tone = 0 }: { checked: boolean; tone?: number }) {
  return (
    <View
      style={[
        s.center,
        {
          width: g.section,
          height: g.section,
          borderRadius: r.round,
          borderWidth: 2,
          borderColor: checked ? tones[tone][1] : c.lineStrong,
          backgroundColor: checked ? tones[tone][1] : c.white,
        },
      ]}
    >
      {checked && <Check size={d.small} color={c.white} strokeWidth={3} />}
    </View>
  );
}
export function Page({
  children,
  title,
  action,
  back = false,
  footer,
  head,
  tab = false,
}: {
  children: ReactNode;
  title?: string;
  action?: ReactNode;
  back?: boolean;
  footer?: ReactNode;
  head?: ReactNode;
  tab?: boolean;
}) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[s.page, { paddingTop: top }]}
    >
      {title && (
        <View style={[s.row, { paddingHorizontal: g.page, minHeight: d.tab }]}>
          {back && (
            <IconButton
              icon={ChevronLeft}
              label="Back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))}
            />
          )}
          <T v={back ? 'section' : 'display'} accessibilityRole="header" style={s.flex}>
            {title}
          </T>
          {action}
        </View>
      )}
      {head}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior={tab ? 'automatic' : 'never'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          s.section,
          {
            flexGrow: 1,
            paddingHorizontal: g.page,
            paddingTop: g.sm,
            paddingBottom: g.section + (tab || footer ? 0 : bottom),
          },
        ]}
      >
        {children}
      </ScrollView>
      {footer && <View style={[s.foot, { paddingBottom: Math.max(bottom, g.lg) }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
export function Empty({
  title,
  detail,
  action,
  onPress,
}: {
  title: string;
  detail: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={[s.center, { gap: g.md, paddingVertical: g.xl }]}>
      <Image source={heart} style={{ width: d.tab * 2, height: d.tab * 2 }} />
      <T v="section" style={s.mid}>
        {title}
      </T>
      <T color={c.soft} style={[s.mid, { maxWidth: 295 }]}>
        {detail}
      </T>
      {action && onPress && <Button title={action} onPress={onPress} icon={ArrowRight} />}
    </View>
  );
}
export function Meter({ ratio, color = c.clay }: { ratio: number; color?: string }) {
  const reduced = useReducedMotion();
  return (
    <View style={{ height: g.sm, backgroundColor: c.white, borderRadius: r.round, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height: '100%',
          backgroundColor: color,
          borderRadius: r.round,
          width: (Math.min(1, ratio) * 100 + '%') as `${number}%`,
          transitionProperty: 'width',
          transitionDuration: reduced ? 0 : 260,
          transitionTimingFunction: 'ease-out',
        }}
      />
    </View>
  );
}
