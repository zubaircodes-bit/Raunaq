import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/providers';
import { getTheme, createStyles } from '../../src/lib/theme';
import { getApprovedEvents, filterEvents, sortEventsByStartDate, formatTime, getDayMonth } from '../../src/lib/dates';
import type { Event, FilterState } from '../../src/types';

const ITEMS_PER_PAGE = 20;

export default function BrowseScreen() {
  const { resolvedTheme } = useTheme();
  const theme = getTheme(resolvedTheme);
  const router = useRouter();

  const [events, setEvents] = useState<Event[]>([]);
  const [displayedEvents, setDisplayedEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    cities: [],
    categories: [],
    formats: [],
    dateRange: 'all',
    customStartDate: null,
    customEndDate: null,
    price: 'any',
    showEnded: false,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [_showFilters, setShowFilters] = useState(false);

  const loadEvents = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
      setPage(1);
      setDisplayedEvents([]);
    } else {
      setIsLoading(true);
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      const approvedEvents = getApprovedEvents();
      let filtered = filterEvents(approvedEvents, { ...filters, search: searchQuery });
      filtered = sortEventsByStartDate(filtered);

      const start = (page - 1) * ITEMS_PER_PAGE;
      const end = start + ITEMS_PER_PAGE;
      const newEvents = filtered.slice(start, end);

      if (refresh || page === 1) {
        setDisplayedEvents(newEvents);
      } else {
        setDisplayedEvents(prev => [...prev, ...newEvents]);
      }
      setHasMore(end < filtered.length);
      setEvents(filtered);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [filters, searchQuery, page]);

  useEffect(() => {
    loadEvents(true);
  }, [filters, searchQuery]);

  useEffect(() => {
    loadEvents(false);
  }, [page]);

  const onRefresh = () => loadEvents(true);
  const onEndReached = () => {
    if (hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const activeFilterCount = filters.cities.length + filters.categories.length + filters.formats.length +
    (filters.dateRange !== 'all' ? 1 : 0) + (filters.price !== 'any' ? 1 : 0) + (filters.showEnded ? 1 : 0);

  const clearAllFilters = () => {
    setFilters({
      cities: [],
      categories: [],
      formats: [],
      dateRange: 'all',
      customStartDate: null,
      customEndDate: null,
      price: 'any',
      showEnded: false,
    });
    setShowFilters(false);
  };

  const renderEventCard = ({ item }: { item: Event }) => (
    <EventCard event={item} theme={theme} onPress={() => router.push(`/event/${item.id}`)} />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={64} color={theme.colors.gray[400]} />
      <Text style={[styles.emptyText, { color: theme.colors.gray[500] }]}>
        {searchQuery || activeFilterCount > 0
          ? 'No events match these filters'
          : 'No upcoming events'}
      </Text>
      <Text style={[styles.emptySubtext, { color: theme.colors.gray[400] }]}>
        {searchQuery || activeFilterCount > 0
          ? 'Try adjusting your search or filters'
          : 'Check back soon for new events'}
      </Text>
      {(searchQuery || activeFilterCount > 0) && (
        <TouchableOpacity style={styles.clearFiltersButton} onPress={clearAllFilters}>
          <Text style={[styles.clearFiltersText, { color: theme.colors.primarySurface }]}>Clear all filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const _renderSkeleton = () => (
    <View style={styles.skeletonCard}>
      <View style={[styles.skeletonDateBlock, { backgroundColor: theme.colors.gray[200] }]} />
      <View style={styles.skeletonContent}>
        <View style={[styles.skeletonLine, { backgroundColor: theme.colors.gray[200], width: '70%' }]} />
        <View style={[styles.skeletonLine, { backgroundColor: theme.colors.gray[200], width: '40%' }]} />
        <View style={[styles.skeletonLine, { backgroundColor: theme.colors.gray[200], width: '60%' }]} />
      </View>
    </View>
  );

  const styles = createStyles({
    container: {
      flex: 1,
      backgroundColor: theme.colors.primarySurface,
    },
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.primarySurface,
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
    resultsPill: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.pill,
      width: 'auto',
      maxWidth: '50%',
    },
    resultsText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.md,
    },
    searchInputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.lg,
      paddingHorizontal: theme.spacing.md,
      height: 48,
    },
    searchIcon: {
      color: theme.colors.gray[400],
      marginRight: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    clearButton: {
      padding: theme.spacing.xs,
    },
    filterButton: {
      marginLeft: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.lg,
      flexDirection: 'row',
      alignItems: 'center',
      height: 48,
    },
    filterButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.ink,
      marginLeft: theme.spacing.xs,
      fontFamily: theme.typography.fonts.body,
    },
    filterChipsContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.md,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      marginRight: theme.spacing.sm,
    },
    filterChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    filterChipRemove: {
      marginLeft: theme.spacing.xs,
      padding: 2,
    },
    clearAllChip: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.paper,
    },
    clearAllChipText: {
      color: theme.colors.paper,
    },
    listContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xxl,
    },
    eventCard: {
      flexDirection: 'row',
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.xl,
      marginBottom: theme.spacing.md,
      overflow: 'hidden',
      ...theme.shadows.md,
    },
    dateBlock: {
      width: 72,
      padding: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.ink,
    },
    dateDay: {
      fontSize: 32,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 36,
    },
    dateMonth: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.paper,
      opacity: 0.8,
      fontFamily: theme.typography.fonts.body,
      marginTop: -4,
    },
    cardContent: {
      flex: 1,
      padding: theme.spacing.md,
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 22,
      marginBottom: theme.spacing.xs,
    },
    cardMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    metaText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.gray[600],
      fontFamily: theme.typography.fonts.body,
      marginLeft: theme.spacing.xs,
    },
    pill: {
      height: 24,
      borderRadius: theme.radii.pill,
      paddingHorizontal: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    categoryPill: {
      backgroundColor: theme.colors.ink,
    },
    categoryPillText: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    formatPill: {
      borderWidth: 1,
    },
    formatPillText: {
      fontSize: 10,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontFamily: theme.typography.fonts.body,
    },
    cityPill: {
      backgroundColor: theme.colors.secondarySurface,
    },
    cityPillText: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    organizerText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
    },
    saveButton: {
      padding: theme.spacing.sm,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    emptyText: {
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
      marginTop: theme.spacing.md,
      fontFamily: theme.typography.fonts.display,
    },
    emptySubtext: {
      fontSize: 15,
      textAlign: 'center',
      marginTop: theme.spacing.xs,
      fontFamily: theme.typography.fonts.body,
    },
    clearFiltersButton: {
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
    },
    clearFiltersText: {
      fontSize: 14,
      fontWeight: '600',
      fontFamily: theme.typography.fonts.body,
    },
    skeletonCard: {
      flexDirection: 'row',
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.xl,
      marginBottom: theme.spacing.md,
      overflow: 'hidden',
      ...theme.shadows.md,
    },
    skeletonDateBlock: {
      width: 72,
      height: '100%',
    },
    skeletonContent: {
      flex: 1,
      padding: theme.spacing.md,
      justifyContent: 'center',
    },
    skeletonLine: {
      height: 16,
      borderRadius: 4,
      marginBottom: theme.spacing.xs,
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }, theme);

  if (isLoading && displayedEvents.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.paper} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>RAUNAQ · PAKISTAN</Text>
        <Text style={styles.headerTitle}>Upcoming</Text>
        <View style={styles.resultsPill}>
          <Text style={styles.resultsText}>{events.length} EVENTS</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={22} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search events..."
            value={searchQuery}
            onChangeText={handleSearchChange}
            placeholderTextColor={theme.colors.gray[400]}
          />
          {searchQuery && (
            <TouchableOpacity style={styles.clearButton} onPress={clearSearch}>
              <Ionicons name="close" size={22} color={theme.colors.gray[400]} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
          <Ionicons name="funnel-outline" size={22} color={theme.colors.ink} />
          <Text style={styles.filterButtonText}>Filters</Text>
        </TouchableOpacity>
      </View>

      {(searchQuery || activeFilterCount > 0) && (
        <View style={styles.filterChipsContainer}>
          {searchQuery && (
            <View style={[styles.filterChip, { backgroundColor: theme.colors.accentHighlight }]}>
              <Text style={styles.filterChipText}>Search: "{searchQuery}"</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={clearSearch}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          )}
          {filters.cities.map(city => (
            <View key={`city-${city}`} style={styles.filterChip}>
              <Text style={styles.filterChipText}>{city}</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, cities: prev.cities.filter(c => c !== city) }))}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          ))}
          {filters.categories.map(cat => (
            <View key={`cat-${cat}`} style={[styles.filterChip, { backgroundColor: theme.colors.categoryColors[cat] }]}>
              <Text style={[styles.filterChipText, { color: theme.colors.paper }]}>{cat.replace('_', ' ')}</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, categories: prev.categories.filter(c => c !== cat) }))}>
                <Ionicons name="close" size={14} color={theme.colors.paper} />
              </TouchableOpacity>
            </View>
          ))}
          {filters.formats.map(fmt => (
            <View key={`fmt-${fmt}`} style={styles.filterChip}>
              <Text style={styles.filterChipText}>{fmt.replace('_', ' ')}</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, formats: prev.formats.filter(f => f !== fmt) }))}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          ))}
          {filters.dateRange !== 'all' && (
            <View key="dateRange" style={styles.filterChip}>
              <Text style={styles.filterChipText}>{filters.dateRange.replace('_', ' ')}</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, dateRange: 'all' }))}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          )}
          {filters.price !== 'any' && (
            <View key="price" style={styles.filterChip}>
              <Text style={styles.filterChipText}>{filters.price === 'free' ? 'Free' : 'Paid'}</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, price: 'any' }))}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          )}
          {filters.showEnded && (
            <View key="showEnded" style={styles.filterChip}>
              <Text style={styles.filterChipText}>Show ended</Text>
              <TouchableOpacity style={styles.filterChipRemove} onPress={() => setFilters(prev => ({ ...prev, showEnded: false }))}>
                <Ionicons name="close" size={14} color={theme.colors.ink} />
              </TouchableOpacity>
            </View>
          )}
          {activeFilterCount > 0 && (
            <TouchableOpacity style={[styles.filterChip, styles.clearAllChip]} onPress={clearAllFilters}>
              <Text style={[styles.filterChipText, styles.clearAllChipText]}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <FlatList
        data={displayedEvents}
        renderItem={renderEventCard}
        keyExtractor={item => item.id}
        onRefresh={onRefresh}
        refreshing={isRefreshing}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
        contentContainerStyle={styles.listContainer}
      />
    </SafeAreaView>
  );
}

function EventCard({ event, theme, onPress }: { event: Event; theme: ReturnType<typeof getTheme>; onPress: () => void }) {
  const { day, month } = getDayMonth(event.startsAt, event.timeZone);
  const timeStr = formatTime(event.startsAt, event.timeZone);
  const categoryColor = theme.colors.categoryColors[event.category] || theme.colors.ink;
  const formatColor = theme.colors.formatColors[event.format] || theme.colors.ink;

  const isOnline = event.format === 'online';
  const formatLabel = isOnline ? 'Online' : event.format === 'in_person' ? 'In-person' : 'Hybrid';
  const cityLabel = event.city || (isOnline ? 'Online' : 'TBD');

  const cardStyles = createStyles({
    card: {
      flexDirection: 'row',
      backgroundColor: theme.colors.paper,
      borderRadius: theme.radii.xl,
      overflow: 'hidden',
      ...theme.shadows.md,
    },
    dateBlock: {
      width: 72,
      padding: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.ink,
      minHeight: 100,
    },
    dateDay: {
      fontSize: 32,
      fontWeight: '800',
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 36,
    },
    dateMonth: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.paper,
      opacity: 0.8,
      fontFamily: theme.typography.fonts.body,
      marginTop: -4,
    },
    cardContent: {
      flex: 1,
      padding: theme.spacing.md,
      justifyContent: 'center',
      minHeight: 100,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.display,
      lineHeight: 22,
      marginBottom: theme.spacing.xs,
    },
    cardMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    metaText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.gray[600],
      fontFamily: theme.typography.fonts.body,
      marginLeft: theme.spacing.xs,
    },
    pill: {
      height: 24,
      borderRadius: theme.radii.pill,
      paddingHorizontal: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    categoryPill: {
      backgroundColor: categoryColor,
    },
    categoryPillText: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.paper,
      fontFamily: theme.typography.fonts.body,
    },
    formatPill: {
      borderWidth: 1,
      borderColor: formatColor,
      backgroundColor: 'transparent',
    },
    formatPillText: {
      fontSize: 10,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: formatColor,
      fontFamily: theme.typography.fonts.body,
    },
    cityPill: {
      backgroundColor: theme.colors.secondarySurface,
    },
    cityPillText: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.colors.ink,
      fontFamily: theme.typography.fonts.body,
    },
    organizerText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.gray[500],
      fontFamily: theme.typography.fonts.body,
    },
  }, theme);

  return (
    <TouchableOpacity style={cardStyles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={cardStyles.dateBlock}>
        <Text style={cardStyles.dateDay}>{day}</Text>
        <Text style={cardStyles.dateMonth}>{month}</Text>
      </View>
      <View style={cardStyles.cardContent}>
        <Text style={cardStyles.cardTitle} numberOfLines={2}>{event.title}</Text>
        <View style={cardStyles.cardMeta}>
          <View style={cardStyles.metaItem}>
            <Ionicons name="time-outline" size={14} color={theme.colors.gray[500]} />
            <Text style={cardStyles.metaText}>{timeStr} · {event.timeZone === 'Asia/Karachi' ? 'PKT' : event.timeZone}</Text>
          </View>
          <View style={cardStyles.pill} style={cardStyles.cityPill}>
            <Text style={cardStyles.cityPillText}>{cityLabel}</Text>
          </View>
          <View style={[cardStyles.pill, cardStyles.formatPill]}>
            <Text style={cardStyles.formatPillText}>{formatLabel}</Text>
          </View>
          <View style={[cardStyles.pill, cardStyles.categoryPill]}>
            <Text style={cardStyles.categoryPillText}>{event.category.replace('_', ' ')}</Text>
          </View>
        </View>
        <Text style={cardStyles.organizerText}>{event.organizerId}</Text>
      </View>
    </TouchableOpacity>
  );
}