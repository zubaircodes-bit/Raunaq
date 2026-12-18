import { Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';
import { useRouter } from 'expo-router';

export default function NotFoundScreen() {
  const { resolvedTheme } = useTheme();
  const theme = getTheme(resolvedTheme);
  const router = useRouter();

  const styles = createStyles({
    container: {
      flex: 1,
      backgroundColor: theme.colors.primarySurface,
    },
    safeArea: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    icon: {
      marginBottom: theme.spacing.md,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.colors.paper,
      textAlign: 'center',
      marginBottom: theme.spacing.xs,
      fontFamily: theme.typography.fonts.display,
    },
    text: {
      fontSize: 16,
      color: theme.colors.paper,
      opacity: 0.7,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
      fontFamily: theme.typography.fonts.body,
    },
    button: {
      backgroundColor: theme.colors.paper,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.radii.lg,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.primarySurface,
      fontFamily: theme.typography.fonts.body,
    },
  }, theme);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Ionicons name="compass-outline" size={80} color={theme.colors.paper} style={styles.icon} opacity={0.5} />
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.text}>
        The screen you're looking for doesn't exist or has been moved.
      </Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/')}>
        <Text style={styles.buttonText}>Go to Browse</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}