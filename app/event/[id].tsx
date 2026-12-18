import { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';
import { getEventById, formatDate, formatTime, getDayMonth, isEventEnded, generateICS, downloadICS } from '../../src/lib/dates';
import type { Event } from '../../src/types';

export default function EventDetailScreen() {
  const { resolvedTheme } = useTheme();
  const theme = getTheme(resolvedTheme);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reminders, setReminders] = useState<('1d' | '1h')[]>([]);

  useEffect(() => {
    if (id) {
      const found = getEventById(id);
      if (found) {
        setEvent(found);
        const savedReminders = ['1d', '1h'].filter(() => {
          try {
            return true;
          } catch {
            return false;
          }
        });
        setReminders(savedReminders);
      }
      setIsLoading(false);
    }
  }, [id]);

  const handleSave = () => {
    Alert.alert('Saved', 'Event saved to your list');
  };

  const handleReminderToggle = (offset: '1d' | '1h') => {
    setReminders(prev => prev.includes(offset) ? prev.filter(r => r !== offset) : [...prev, offset]);
  };

  const handleCalendarExport = () => {
    if (event) {
      if (Platform.OS === 'web') {
        downloadICS(event);
      } else {
        const ics = generateICS(event);
        Share.share({
          title: event.title,
          message: `${event.title}\n${formatDate(event.startsAt)} at ${formatTime(event.startsAt, event.timeZone)}`,
          url: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
        });
      }
    }
  };

  const handleShare = async () => {
    if (event) {
      try {
        await Share.share({
          title: event.title,
          message: `Check out this event: ${event.title}\n${formatDate(event.startsAt)} at ${formatTime(event.startsAt, event.timeZone)}\nhttps://raunaq.app/events/${event.id}`,
          url: `https://raunaq.app/events/${event.id}`,
        });
      } catch {
        // ignore
      }
    }
  };

  const handleRegistrationLink = () => {
    if (event?.registrationUrl) {
      Linking.openURL(event.registrationUrl);
    }
  };

  const styles = createStyles({
    container: {
      flex: 1,
      backgroundColor: theme.colors.primarySurface,
    },
    safeArea: {
      flex: 1,
    },
    hero: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.lg,
    },
    categoryBadge: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.alertSurface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radii.pill,
      marginBottom: theme.spacing.md,
    },
    categoryText: {
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    dateBlock: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginBottom: theme.spacing.md,
    },
    dateDay: {
      fontSize: 64,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 68,
      marginRight: theme.spacing.md,
    },
    dateMonthTime: {
      flex: 1,
    },
    dateMonth: {
      fontSize: 14,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.paper,
      opacity: 0.8,
      fontFamily: theme.typography.fonts.body,
      marginBottom: theme.spacing.xs,
    },
    dateTime: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    dateTimezone: {
      fontSize: 12,
      color: theme.colors.paper,
      opacity: 0.7,
      fontFamily: theme.typography.fonts.body,
      marginTop: 2,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 34,
      letterSpacing: -0.5,
    },
    content: {
      flex: 1,
      backgroundColor: theme.colors.paper,
      borderTopLeftRadius: theme.radii.xxl,
      borderTopRightRadius: theme.radii.xxl,
      marginTop: -theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.xxxl + 100,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
      marginBottom: theme.spacing.md,
      marginTop: theme.spacing.lg,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    detailIcon: {
      color: theme.colors.gray[400],
      marginRight: theme.spacing.md,
      width: 24,
    },
    detailText: {
      flex: 1,
      fontSize: 16,
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    metaPills: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
    metaPill: {
      height: 28,
      borderRadius: theme.radii.pill,
      paddingHorizontal: theme.spacing.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    formatPill: {
      borderWidth: 1,
    },
    cityPill: {
      backgroundColor: theme.colors.secondarySurface,
    },
    paidPill: {
      backgroundColor: theme.colors.accentHighlight,
    },
    metaPillText: {
      fontSize: 11,
      fontWeight: '600',
      fontFamily: theme.typography.fonts.body,
    },
    description: {
      fontSize: 16,
      color: theme.colors.ink,
      lineHeight: 24,
      fontFamily: theme.typography.fonts.body,
      marginTop: theme.spacing.md,
    },
    actionBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.paper,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.gray[200],
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      paddingBottom: theme.spacing.xl + 20,
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      borderRadius: theme.radii.lg,
      gap: theme.spacing.xs,
    },
    actionButtonPrimary: {
      backgroundColor: theme.colors.primarySurface,
    },
    actionButtonSecondary: {
      backgroundColor: theme.colors.gray[100],
      borderWidth: 1,
      borderColor: theme.colors.gray[300],
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: '700',
      fontFamily: theme.typography.fonts.body,
    },
    actionButtonTextPrimary: {
      color: theme.colors.paper,
    },
    actionButtonTextSecondary: {
      color: theme.colors.ink,
    },
    actionButtonDisabled: {
      opacity: 0.5,
    },
    endedBadge: {
      position: 'absolute',
      top: theme.spacing.lg,
      right: theme.spacing.lg,
      backgroundColor: theme.colors.gray[500],
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radii.pill,
    },
    endedBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    pendingBadge: {
      position: 'absolute',
      top: theme.spacing.lg,
      right: theme.spacing.lg,
      backgroundColor: theme.colors.accentHighlight,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radii.pill,
    },
    pendingBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    reminderOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.gray[200],
    },
    reminderLabel: {
      fontSize: 16,
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    reminderTime: {
      fontSize: 13,
      color: theme.colors.gray[500],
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

  if (!event) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.colors.paper} opacity={0.5} />
          <Text style={{ color: theme.colors.paper, fontSize: 20, fontWeight: '700', marginTop: theme.spacing.md, textAlign: 'center', fontFamily: theme.typography.fonts.display }}>
            Event not found
          </Text>
          <Text style={{ color: theme.colors.paper, opacity: 0.7, marginTop: theme.spacing.xs, textAlign: 'center', fontFamily: theme.typography.fonts.body }}>
            This event may have been removed or doesn't exist.
          </Text>
          <TouchableOpacity style={styles.actionButtonPrimary} onPress={() => router.back()}>
            <Text style={styles.actionButtonTextPrimary}>Back to Browse</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const ended = isEventEnded(event);
  const isPending = event.status === 'pending';
  const categoryColor = theme.colors.categoryColors[event.category] || theme.colors.ink;
  const formatColor = theme.colors.formatColors[event.format] || theme.colors.ink;
  const { day, month } = getDayMonth(event.startsAt, event.timeZone);
  const timeStr = formatTime(event.startsAt, event.timeZone);
  const formatLabel = event.format === 'online' ? 'Online' : event.format === 'in_person' ? 'In-person' : 'Hybrid';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          {isPending && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>PENDING</Text>
            </View>
          )}
          {ended && !isPending && (
            <View style={styles.endedBadge}>
              <Text style={styles.endedBadgeText}>ENDED</Text>
            </View>
          )}
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
            <Text style={styles.categoryText}>{event.category.replace('_', ' ')}</Text>
          </View>
          <View style={styles.dateBlock}>
            <Text style={styles.dateDay}>{day}</Text>
            <View style={styles.dateMonthTime}>
              <Text style={styles.dateMonth}>{month}</Text>
              <Text style={styles.dateTime}>{timeStr}</Text>
              <Text style={styles.dateTimezone}>{event.timeZone === 'Asia/Karachi' ? 'PKT' : event.timeZone}</Text>
            </View>
          </View>
          <Text style={styles.title} numberOfLines={3}>{event.title}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.metaPills}>
            <View style={[styles.metaPill, styles.formatPill, { borderColor: formatColor }]}>
              <Text style={[styles.metaPillText, { color: formatColor }]}>{formatLabel}</Text>
            </View>
            {event.city && (
              <View style={[styles.metaPill, styles.cityPill]}>
                <Text style={styles.metaPillText}>{event.city}</Text>
              </View>
            )}
            {event.isPaid && (
              <View style={[styles.metaPill, styles.paidPill]}>
                <Text style={styles.metaPillText}>PAID</Text>
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={22} style={styles.detailIcon} />
            <Text style={styles.detailText}>{formatDate(event.startsAt, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={22} style={styles.detailIcon} />
            <Text style={styles.detailText}>{timeStr} · {event.timeZone === 'Asia/Karachi' ? 'PKT' : event.timeZone}</Text>
          </View>
          {event.city && (
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={22} style={styles.detailIcon} />
              <Text style={styles.detailText}>{event.city} · {event.venueOrUrl}</Text>
            </View>
          )}
          {!event.city && event.format === 'online' && (
            <View style={styles.detailRow}>
              <Ionicons name="globe-outline" size={22} style={styles.detailIcon} />
              <Text style={styles.detailText}>Online · {event.venueOrUrl}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={22} style={styles.detailIcon} />
            <Text style={styles.detailText}>{event.organizerId}</Text>
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{event.description}</Text>

          {event.registrationUrl && (
            <>
              <Text style={styles.sectionTitle}>Registration</Text>
              <TouchableOpacity style={styles.detailRow} onPress={handleRegistrationLink}>
                <Ionicons name="link-outline" size={22} style={styles.detailIcon} />
                <Text style={{ ...styles.detailText, color: theme.colors.primarySurface, textDecorationLine: 'underline' }}>
                  {event.registrationUrl}
                </Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={styles.sectionTitle}>Reminders</Text>
          <View style={styles.reminderOption}>
            <Text style={styles.reminderLabel}>1 day before</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <Text style={styles.reminderTime}>
                {formatDate(getDayMonth(event.startsAt, event.timeZone) as any, { weekday: 'short', month: 'short', day: 'numeric' })} at {timeStr}
              </Text>
              <Switch
                value={reminders.includes('1d')}
                onValueChange={() => handleReminderToggle('1d')}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.primarySurface }}
                thumbColor={theme.colors.paper}
                disabled={ended}
              />
            </View>
          </View>
          <View style={styles.reminderOption}>
            <Text style={styles.reminderLabel}>1 hour before</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <Text style={styles.reminderTime}>At {timeStr}</Text>
              <Switch
                value={reminders.includes('1h')}
                onValueChange={() => handleReminderToggle('1h')}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.primarySurface }}
                thumbColor={theme.colors.paper}
                disabled={ended}
              />
            </View>
          </View>
        </View>

        <View style={styles.actionBar}>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary, !ended && styles.actionButtonPrimary]}
            onPress={handleSave}
            disabled={ended}
          >
            <Ionicons name={reminders.includes('1d') || reminders.includes('1h') ? 'bookmark' : 'bookmark-outline'} size={20} color={theme.colors.ink} />
            <Text style={styles.actionButtonTextSecondary}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonPrimary]}
            onPress={handleCalendarExport}
            disabled={ended}
          >
            <Ionicons name="calendar-outline" size={20} color={theme.colors.paper} />
            <Text style={styles.actionButtonTextPrimary}>Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={handleShare}
            disabled={ended}
          >
            <Ionicons name="share-outline" size={20} color={theme.colors.ink} />
            <Text style={styles.actionButtonTextSecondary}>Share</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}