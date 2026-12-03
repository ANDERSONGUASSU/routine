import { View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';

export interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
}

export function StatTile({ label, value, hint }: StatTileProps) {
  const theme = useAppTheme();
  return (
    <View
      // eslint-disable-next-line react-native/no-inline-styles
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        flex: 1,
        padding: theme.spacing.md,
        gap: 2,
      }}
    >
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <AppText variant="heading" weight="700">
        {value}
      </AppText>
      {hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
