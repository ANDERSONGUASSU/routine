/* eslint-disable react-native/no-inline-styles */
import { memo } from 'react';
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
}

const TaskRowComponent = memo(function TaskRowComponent({
  title,
  required,
  done = false,
  meta,
}: TaskRowProps) {
  const theme = useAppTheme();
  return (
    <View
      accessible
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done, disabled: true }}
      accessibilityLabel={title}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.md,
        minHeight: 44,
      }}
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
        {meta ? (
          <AppText variant="caption" muted>
            {meta}
          </AppText>
        ) : null}
      </View>
      {required ? <Badge label="Obrigatória" tone="accent" /> : null}
    </View>
  );
});

export const TaskRow = TaskRowComponent;
