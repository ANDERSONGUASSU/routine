import { memo } from 'react';
import { Image, Switch, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import type { AppCatalogEntry } from '../blocking.types';

export interface BlockedAppRowProps {
  app: AppCatalogEntry;
  icon: string | null;
  blocked: boolean;
  disabled: boolean;
  onToggle: (app: AppCatalogEntry) => void;
}

function initialOf(label: string): string {
  const trimmed = label.trim();
  return (trimmed[0] ?? '?').toUpperCase();
}

function BlockedAppRowBase({
  app,
  icon,
  blocked,
  disabled,
  onToggle,
}: BlockedAppRowProps) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
      }}
    >
      {icon ? (
        <Image
          source={{ uri: icon }}
          style={{ width: 40, height: 40, borderRadius: 8 }}
        />
      ) : (
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <AppText weight="700">{initialOf(app.label)}</AppText>
        </View>
      )}
      <View style={{ flex: 1 }}>
        <AppText numberOfLines={1}>{app.label}</AppText>
        <AppText variant="caption" muted numberOfLines={1}>
          {app.packageName}
        </AppText>
      </View>
      <Switch
        value={blocked}
        disabled={disabled}
        onValueChange={() => onToggle(app)}
        accessibilityLabel={`Bloquear ${app.label}`}
        trackColor={{ true: theme.colors.accent }}
      />
    </View>
  );
}

export const BlockedAppRow = memo(BlockedAppRowBase);
