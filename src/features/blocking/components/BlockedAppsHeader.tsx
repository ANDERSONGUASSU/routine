import { TextInput, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

export interface BlockedAppsHeaderProps {
  blockedCount: number;
  query: string;
  onQueryChange: (value: string) => void;
}

export function BlockedAppsHeader({
  blockedCount,
  query,
  onQueryChange,
}: BlockedAppsHeaderProps) {
  const theme = useAppTheme();
  const label =
    blockedCount === 1 ? '1 bloqueado' : `${blockedCount} bloqueados`;
  return (
    <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <TextInput
        value={query}
        onChangeText={onQueryChange}
        placeholder="Buscar app"
        placeholderTextColor={theme.colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Buscar app"
        style={{
          minHeight: 44,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
          color: theme.colors.text,
          backgroundColor: theme.colors.surface,
        }}
      />
    </View>
  );
}
