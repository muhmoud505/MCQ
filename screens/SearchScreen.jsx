import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import useAppStore from '../utils/useAppStore';
import COLORS, { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../utils/colors';

const SearchScreen = () => {
  const [query, setQuery] = useState('');
  
  const searchResults = useAppStore((state) => state.searchResults);
  const isSearching = useAppStore((state) => state.isSearching);
  const searchQuestions = useAppStore((state) => state.searchQuestions);

  const handleSearch = (text) => {
    setQuery(text);
    searchQuestions(text);
  };

  const renderItem = ({ item }) => (
    <View style={styles.resultCard}>
      <View style={styles.subjectBadge}>
        <Text style={styles.subjectText}>{item.subjectId?.name || 'Unknown Subject'}</Text>
      </View>
      <Text style={styles.questionText}>{item.question}</Text>
      <View style={styles.answerPreview}>
        <Text style={styles.answerLabel}>Answer: </Text>
        <Text style={styles.answerText} numberOfLines={1}>{item.answer}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* SEARCH BAR */}
      <View style={styles.searchHeader}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.label} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search across all questions..."
            placeholderTextColor={COLORS.label}
            value={query}
            onChangeText={handleSearch}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.label} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* RESULTS */}
      {isSearching ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            query.length > 1 ? (
              <Text style={styles.emptyText}>No results found for "{query}"</Text>
            ) : (
              <Text style={styles.emptyText}>Type at least 2 characters to search...</Text>
            )
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchHeader: { padding: SPACING.padding, paddingBottom: SPACING.sm },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  searchInput: { flex: 1, marginLeft: SPACING.sm, color: COLORS.headline, ...TYPOGRAPHY.body },
  listContent: { padding: SPACING.padding, paddingTop: 0 },
  resultCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  subjectText: { ...TYPOGRAPHY.labelSmall, color: COLORS.primary, fontWeight: '600' },
  questionText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.headline, marginBottom: SPACING.xs },
  answerPreview: { flexDirection: 'row', alignItems: 'center' },
  answerLabel: { ...TYPOGRAPHY.bodySmall, color: COLORS.label },
  answerText: { ...TYPOGRAPHY.bodySmall, color: COLORS.secondaryText, flex: 1 },
  emptyText: { ...TYPOGRAPHY.body, color: COLORS.label, textAlign: 'center', marginTop: 50 },
});

export default SearchScreen;