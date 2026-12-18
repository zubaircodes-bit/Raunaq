import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';
import { useRouter } from 'expo-router';

export default function SubmitScreen() {
  const { resolvedTheme } = useTheme();
  const { user, isLoading } = useAuth();
  const theme = getTheme(resolvedTheme);
  const router = useRouter();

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
    icon: {
      marginBottom: theme.spacing.md,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.colors.paper,
      textAlign: 'center',
      marginBottom: theme.spacing.xs,
      fontFamily: theme.typography.fonts.display,
    },
    text: {
      fontSize: 15,
      color: theme.colors.paper,
      opacity: 0.7,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
      fontFamily: theme.typography.fonts.body,
    },
    signInButton: {
      backgroundColor: theme.colors.paper,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.radii.lg,
      marginBottom: theme.spacing.md,
    },
    signInButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.primarySurface,
      fontFamily: theme.typography.fonts.body,
    },
    infoText: {
      fontSize: 13,
      color: theme.colors.paper,
      opacity: 0.6,
      textAlign: 'center',
      fontFamily: theme.typography.fonts.body,
    },
  }, theme);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.colors.paper, fontSize: 16 }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerLabel}>RAUNAQ · PAKISTAN</Text>
          <Text style={styles.headerTitle}>Submit</Text>
        </View>
        <View style={styles.content}>
          <Ionicons name="add-circle-outline" size={64} color={theme.colors.paper} style={styles.icon} opacity={0.5} />
          <Text style={styles.title}>Sign in to submit</Text>
          <Text style={styles.text}>
            Submit tech and design events for review. Once approved, they'll appear in the Browse feed for everyone to discover.
          </Text>
          <TouchableOpacity style={styles.signInButton} onPress={() => router.push('/auth/sign-in')}>
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>
          <Text style={styles.infoText}>Don't have an account? Sign up with your email.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>RAUNAQ · PAKISTAN</Text>
        <Text style={styles.headerTitle}>Submit Event</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>Submit form coming soon</Text>
        <Text style={styles.text}>
          Multi-step submission form with validation, draft saving, and rate limiting will be implemented here.
        </Text>
      </View>
    </SafeAreaView>
  );
}