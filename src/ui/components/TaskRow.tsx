/* eslint-disable react-native/no-inline-styles */
import { memo } from 'react';
import { Pressable } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import { View } from 'react-native';
import { Check, Circle } from 'lucide-react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Badge } from './Badge';

export interface TaskRowProps {
  title: string;
  required: boolean;
  done?: boolean;
  meta?: string;
  accessibilityHint?: string;
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
}

const TaskRowComponent = memo(function TaskRowComponent({
  title,
  required,
  done = false,
  meta,
  onPress,
  onLongPress,
  accessibilityHint,
}: TaskRowProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessible
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.md,
        minHeight: 44,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {done ? (
        <Check size={22} color={theme.colors.success} />
      ) : (
        <Circle size={22} color={theme.colors.muted} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText
          muted={done}
          style={done ? { textDecorationLine: 'line-through' } : undefined}
        >
          {title}
        </AppText>
        {meta && (
          <AppText variant="caption" muted>
            {meta}
          </AppText>
        )}
      </View>
      {required ? <Badge label="Obrigatória" tone="accent" /> : null}
    </Pressable>
  );
});

export const TaskRow = TaskRowComponent;
