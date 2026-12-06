import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import type { StatusDescription } from '../lib/status-descriptions';
import type { NotificationStatusAction } from '../notifications.types';
import { StatusDot } from './StatusDot';

export interface NotificationStatusRowProps {
  readonly model: StatusDescription;
  readonly action?: NotificationStatusAction | undefined;
}

export function NotificationStatusRow({
  model,
  action,
}: NotificationStatusRowProps) {
  const theme = useAppTheme();

  return (
    <View style={[styles.row, { gap: theme.spacing.md }]}>
      <StatusDot tone={model.tone} />
      <View style={styles.content}>
        <AppText weight="600">{model.title}</AppText>
        <AppText variant="caption" muted>
          {model.description}
        </AppText>
      </View>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={styles.action}
        >
          <AppText variant="caption" weight="600" color={theme.colors.accent}>
            {action.label}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  content: {
    flex: 1,
  },
  action: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
