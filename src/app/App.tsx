import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../ui/tokens';

export function App() {
  const dark = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={[styles.screen, dark ? styles.dark : styles.light]}>
        <View style={[styles.card, dark ? styles.cardDark : styles.cardLight]}>
          <Text
            style={[styles.title, dark ? styles.textDark : styles.textLight]}
          >
            Rotina
          </Text>
          <Text
            style={[
              styles.subtitle,
              dark ? styles.mutedDark : styles.mutedLight,
            ]}
          >
            Rotina, tarefas e bloqueio de apps.
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Fase 0 · scaffold</Text>
          </View>
          <Text
            style={[styles.hint, dark ? styles.mutedDark : styles.mutedLight]}
          >
            O motor de rotina e o bloqueio nativo entram na próxima etapa.
          </Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  light: { backgroundColor: colors.background },
  dark: { backgroundColor: colors.darkBackground },
  card: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md },
  cardLight: { backgroundColor: colors.surface },
  cardDark: { backgroundColor: colors.darkSurface },
  title: { fontSize: 40, fontWeight: '700', letterSpacing: -1 },
  textLight: { color: colors.text },
  textDark: { color: colors.darkText },
  subtitle: { fontSize: 18, lineHeight: 26 },
  mutedLight: { color: colors.muted },
  mutedDark: { color: colors.darkMuted },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  badgeText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  hint: { fontSize: 14, lineHeight: 20 },
});

export default App;
