import { ActivityIndicator, FlatList, View } from 'react-native';
import type { DataLayer } from '../../../data/data-layer';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';
import { BlockedAppRow } from '../components/BlockedAppRow';
import { BlockedAppsHeader } from '../components/BlockedAppsHeader';
import type { AppCatalog, AppCatalogEntry } from '../blocking.types';
import { filterApps } from '../lib/filter-apps';
import { useAppIcon } from '../hooks/useAppIcon';
import { useBlockedApps } from '../hooks/useBlockedApps';

export interface BlockedAppsScreenProps {
  layer: DataLayer;
  catalog: AppCatalog;
  onPolicyChanged: () => Promise<void>;
}

function IconRow(props: {
  app: AppCatalogEntry;
  catalog: AppCatalog;
  blocked: boolean;
  disabled: boolean;
  onToggle: (app: AppCatalogEntry) => void;
}) {
  const icon = useAppIcon(props.catalog, props.app.packageName);
  return (
    <BlockedAppRow
      app={props.app}
      icon={icon}
      blocked={props.blocked}
      disabled={props.disabled}
      onToggle={props.onToggle}
    />
  );
}

export function BlockedAppsScreen({
  layer,
  catalog,
  onPolicyChanged,
}: BlockedAppsScreenProps) {
  const theme = useAppTheme();
  const api = useBlockedApps(layer, catalog, onPolicyChanged);
  const filtered = filterApps(api.apps, api.query);
  const blockedCount = api.apps.filter(a =>
    api.isBlocked(a.packageName),
  ).length;

  if (api.loading) {
    return (
      <Screen>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </Screen>
    );
  }
  if (api.error && api.apps.length === 0) {
    return (
      <Screen>
        <EmptyState
          title="Algo deu errado"
          description={api.error}
          action={<Button label="Tentar novamente" onPress={api.refresh} />}
        />
      </Screen>
    );
  }
  return (
    <Screen padded={false}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.packageName}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: theme.spacing.lg,
          gap: theme.spacing.xs,
          flexGrow: 1,
        }}
        ListHeaderComponent={
          <BlockedAppsHeader
            blockedCount={blockedCount}
            query={api.query}
            onQueryChange={api.setQuery}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="Nenhum app encontrado"
            description="Tente outro termo de busca."
          />
        }
        renderItem={({ item }) => (
          <IconRow
            app={item}
            catalog={catalog}
            blocked={api.isBlocked(item.packageName)}
            disabled={api.saving}
            onToggle={api.toggle}
          />
        )}
      />
      {api.error ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.md,
          }}
        >
          <AppText variant="caption" color={theme.colors.danger}>
            {api.error}
          </AppText>
        </View>
      ) : null}
    </Screen>
  );
}
