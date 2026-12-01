import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import useAppStore from '../utils/useAppStore';
import COLORS, { BORDER_RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../utils/colors';

const StatisticsScreen = () => {
  const stats = useAppStore((state) => state.stats);
  const isLoading = useAppStore((state) => state.isLoading);
  const fetchStats = useAppStore((state) => state.fetchStats);

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading || !stats) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* OVERALL MASTERY */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Mastery</Text>
          <View style={styles.masteryRow}>
            <Text style={styles.masteryNumber}>{stats.overallMastery}%</Text>
            <Text style={styles.masteryLabel}>Mastered</Text>
          </View>
          <Text style={styles.masterySubtext}>
            {stats.masteredQuestions} / {stats.totalQuestions} Questions Mastered
          </Text>
        </View>

        {/* STREAK */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons name="flame" size={32} color={stats.streak > 0 ? COLORS.medium : COLORS.label} />
            <View style={{ marginLeft: SPACING.md }}>
              <Text style={styles.cardTitle}>Study Streak</Text>
              <Text style={styles.masteryNumber}>{stats.streak} Days</Text>
            </View>
          </View>
          {stats.streak === 0 && (
            <Text style={styles.streakWarning}>
              Take a quiz today to start a new streak! 🔥
            </Text>
          )}
        </View>

        {/* SUBJECT BREAKDOWN */}
        <Text style={styles.sectionTitle}>Subject Breakdown</Text>
        {(stats.subjectStats || []).map((subject) => (
          <View key={subject.subjectId} style={styles.subjectCard}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectName}>
                {subject.icon} {subject.name}
              </Text>
              <Text style={styles.subjectMastery}>{subject.mastery}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${subject.mastery}%` }]} />
            </View>
            <Text style={styles.subjectCount}>{subject.questionCount} questions</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.padding },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardTitle: { ...TYPOGRAPHY.h4, color: COLORS.headline, marginBottom: SPACING.xs },
  masteryRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: SPACING.xs },
  masteryNumber: { fontSize: 36, fontWeight: '800', color: COLORS.primary, fontFamily: 'Inter_700Bold' },
  masteryLabel: { ...TYPOGRAPHY.body, color: COLORS.label, marginLeft: SPACING.sm },
  masterySubtext: { ...TYPOGRAPHY.bodySmall, color: COLORS.label },
  row: { flexDirection: 'row', alignItems: 'center' },
  sectionTitle: { ...TYPOGRAPHY.h3, color: COLORS.headline, marginTop: SPACING.lg, marginBottom: SPACING.md },
  subjectCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  subjectHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  subjectName: { ...TYPOGRAPHY.bodyMedium, color: COLORS.headline, fontWeight: '600' },
  subjectMastery: { ...TYPOGRAPHY.bodyMedium, color: COLORS.primary, fontWeight: '700' },
  progressBar: { height: 6, backgroundColor: COLORS.divider, borderRadius: 3, overflow: 'hidden', marginBottom: SPACING.xs },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  subjectCount: { ...TYPOGRAPHY.labelSmall, color: COLORS.label, textAlign: 'right' },
  streakWarning: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.medium,
    marginTop: SPACING.md,
    fontStyle: 'italic',
  },
});

export default StatisticsScreen;