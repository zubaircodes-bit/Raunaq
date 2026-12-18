import { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { resolvedTheme } = useTheme();
  const { user, _signOut, isLoading } = useAuth();
  const theme = getTheme(resolvedTheme);
  const router = useRouter();

  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('system');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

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
    profileCard: {
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.xl,
      ...theme.shadows.md,
    },
    profileHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.primarySurface,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.md,
    },
    avatarText: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
    },
    profileInfo: {
      flex: 1,
    },
    profileName: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.display,
    },
    profileEmail: {
      fontSize: 14,
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
      marginTop: 2,
    },
    profileRole: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.primarySurface,
      fontFamily: theme.typography.fonts.body,
      marginTop: 4,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      backgroundColor: theme.colors.secondarySurface,
      borderRadius: theme.radii.pill,
      width: 'auto',
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
      marginBottom: theme.spacing.md,
      marginTop: theme.spacing.md,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.gray[200],
    },
    settingInfo: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    settingSubtitle: {
      fontSize: 13,
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
      marginTop: 2,
    },
    signOutButton: {
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.alertSurface,
      borderRadius: theme.radii.lg,
      alignItems: 'center',
    },
    signOutButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    versionText: {
      textAlign: 'center',
      color: theme.colors.gray[400],
      fontSize: 13,
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.lg,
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
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={28} color={theme.colors.paper} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Sign in</Text>
              <Text style={styles.profileEmail}>Access saved events, reminders, and submissions</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.signOutButton} onPress={() => router.push('/auth/sign-in')}>
            <Text style={styles.signOutButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>RAUNAQ · PAKISTAN</Text>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.email.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.email}</Text>
            <Text style={styles.profileEmail}>Signed in</Text>
            <Text style={styles.profileRole}>{user.role}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Theme</Text>
            <Text style={styles.settingSubtitle}>Choose light, dark, or match system</Text>
          </View>
          <TouchableOpacity onPress={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}>
            <Text style={{ color: theme.colors.primarySurface, fontWeight: '600' }}>
              {themeMode === 'dark' ? 'Dark' : themeMode === 'light' ? 'Light' : 'System'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Notifications</Text>
            <Text style={styles.settingSubtitle}>Receive reminders and event updates</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: theme.colors.gray[300], true: theme.colors.primarySurface }}
            thumbColor={theme.colors.paper}
          />
        </View>

        {user.role === 'reviewer' && (
          <>
            <Text style={styles.sectionTitle}>Reviewer</Text>
            <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/admin/queue')}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Review Queue</Text>
                <Text style={styles.settingSubtitle}>Review pending event submissions</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/auth/sign-in')}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Sign Out</Text>
            <Text style={styles.settingSubtitle}>Sign out of your account</Text>
          </View>
          <Ionicons name="log-out-outline" size={20} color={theme.colors.alertSurface} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingRow} onPress={() => {}}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Delete Account</Text>
            <Text style={styles.settingSubtitle}>Permanently delete your data</Text>
          </View>
          <Ionicons name="trash-outline" size={20} color={theme.colors.alertSurface} />
        </TouchableOpacity>
      </View>

      <Text style={styles.versionText}>Raunaq v0.1.0-preview</Text>
    </SafeAreaView>
  );
}