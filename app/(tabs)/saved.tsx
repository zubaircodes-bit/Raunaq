import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';

export default function SavedScreen() {
  const { resolvedTheme } = useTheme();
  const theme = getTheme(resolvedTheme);

  const styles = createStyles({
    container: {
      flex: 1,
      backgroundColor: theme.colors.primarySurface,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.md,
    },
    headerLabel: {
      fontSize: 13,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.paper,
      opacity: 0.8,
      fontFamily: theme.typography.fonts.body,
      marginBottom: theme.spacing.xs,
    },
    headerTitle: {
      fontSize: 36,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 40,
      letterSpacing: -0.5,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    emptyIcon: {
      marginBottom: theme.spacing.md,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.colors.paper,
      textAlign: 'center',
      marginBottom: theme.spacing.xs,
      fontFamily: theme.typography.fonts.display,
    },
    emptyText: {
      fontSize: 15,
      color: theme.colors.paper,
      opacity: 0.7,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
      fontFamily: theme.typography.fonts.body,
    },
    browseButton: {
      backgroundColor: theme.colors.paper,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.radii.lg,
    },
    browseButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.primarySurface,
      fontFamily: theme.typography.fonts.body,
    },
  }, theme);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>RAUNAQ · PAKISTAN</Text>
        <Text style={styles.headerTitle}>Saved</Text>
      </View>
      <View style={styles.content}>
        <Ionicons name="bookmark-outline" size={64} color={theme.colors.paper} style={styles.emptyIcon} opacity={0.5} />
        <Text style={styles.emptyTitle}>No saved events</Text>
        <Text style={styles.emptyText}>
          Tap the bookmark icon on any event to save it here. Your saved events sync across devices when you sign in.
        </Text>
        <TouchableOpacity style={styles.browseButton}>
          <Text style={styles.browseButtonText}>Browse Events</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}