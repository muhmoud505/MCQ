import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import useAppStore from '../utils/useAppStore';
import COLORS, {
  BORDER_RADIUS,
  COMPONENT_SIZES,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../utils/colors';

// ============================================================
// QUIZ SUMMARY SCREEN
// ============================================================

const QuizSummaryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { subjectId, subjectName, isDailyQuiz } = route.params || {};

  // ============================================================
  // STATE FROM STORE
  // ============================================================

  const quizQuestions = useAppStore((state) => state.quizQuestions);
  const quizAnswers = useAppStore((state) => state.quizAnswers);
  const resetQuiz = useAppStore((state) => state.resetQuiz);
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);
  const fetchDailyQuizQuestions = useAppStore((state) => state.fetchDailyQuizQuestions);

  // ============================================================
  // COMPUTE RESULTS
  // ============================================================

  const totalQuestions = quizQuestions.length;
  const answeredQuestions = quizAnswers.filter((a) => a !== null).length;
  const correctAnswers = quizAnswers.filter((a) => a?.isCorrect).length;
  const incorrectAnswers = answeredQuestions - correctAnswers;

  const score =
    totalQuestions > 0
      ? Math.round((correctAnswers / totalQuestions) * 100)
      : 0;

  // ============================================================
  // GET INCORRECT QUESTIONS FOR REVIEW
  // ============================================================

  const incorrectQuestions = quizQuestions
    .map((question, index) => ({
      question,
      answer: quizAnswers[index],
      index,
    }))
    .filter((item) => item.answer !== null && item.answer.isCorrect === false);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleBackToHome = () => {
    resetQuiz();
    navigation.navigate('HomeScreen');
  };

  const handleRetakeQuiz = async () => {
    resetQuiz();
    if (isDailyQuiz) {
      try {
        await fetchDailyQuizQuestions(20);
      } catch (error) {
        console.error('❌ Failed to reload daily quiz:', error);
      }
      navigation.replace('QuizQuestion', {
        subjectName: 'Daily Quiz',
        isDailyQuiz: true,
      });
    } else {
      navigation.replace('QuizQuestion', {
        subjectId,
        subjectName,
      });
    }
  };

  // ============================================================
  // GET SCORE COLOR
  // ============================================================

  const getScoreColor = () => {
    if (score >= 80) return COLORS.correct;
    if (score >= 60) return COLORS.medium;
    return COLORS.incorrect;
  };

  const getScoreMessage = () => {
    if (score >= 90) return "Outstanding! 🏆";
    if (score >= 80) return 'Great job! 🎉';
    if (score >= 70) return 'Good work! 👍';
    if (score >= 50) return 'Keep practicing! 💪';
    return 'More practice needed 📚';
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ============================================================
            HEADER - Celebration
        ============================================================ */}
        <View style={styles.header}>
          <View style={styles.celebrationIcon}>
            <Ionicons name="trophy" size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.headerTitle}>Quiz Complete!</Text>
          <Text style={styles.headerSubtitle}>
            {subjectName || 'Quiz Results'}
          </Text>
        </View>

        {/* ============================================================
            SCORE CIRCLE
        ============================================================ */}
        <View style={styles.scoreCircleContainer}>
          <View style={[styles.scoreCircleOuter, { borderColor: getScoreColor() + '30' }]}>
            <View style={[styles.scoreCircle, { borderColor: getScoreColor() }]}>
              <Text style={[styles.scoreNumber, { color: getScoreColor() }]}>
                {score}%
              </Text>
              <Text style={styles.scoreLabel}>
                {correctAnswers} / {totalQuestions}
              </Text>
            </View>
          </View>

          <Text style={styles.scoreMessage}>{getScoreMessage()}</Text>
        </View>

        {/* ============================================================
            STATS ROW
        ============================================================ */}
        <View style={styles.statsRow}>
          {/* Correct */}
          <View style={[styles.statCard, styles.correctCard]}>
            <Ionicons
              name="checkmark-circle"
              size={32}
              color={COLORS.correct}
            />
            <Text style={[styles.statNumber, { color: COLORS.correct }]}>
              {correctAnswers}
            </Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>

          {/* Incorrect */}
          <View style={[styles.statCard, styles.incorrectCard]}>
            <Ionicons name="close-circle" size={32} color={COLORS.incorrect} />
            <Text style={[styles.statNumber, { color: COLORS.incorrect }]}>
              {incorrectAnswers}
            </Text>
            <Text style={styles.statLabel}>Incorrect</Text>
          </View>
        </View>

        {/* ============================================================
            REVIEW INCORRECT SECTION
        ============================================================ */}
        {incorrectQuestions.length > 0 && (
          <View style={styles.reviewSection}>
            <View style={styles.reviewHeader}>
              <Ionicons name="refresh" size={20} color={COLORS.headline} />
              <Text style={styles.reviewTitle}>
                Review Incorrect ({incorrectQuestions.length})
              </Text>
            </View>

            {incorrectQuestions.map((item) => (
              <View key={item.question._id} style={styles.reviewCard}>
                {/* Question */}
                <View style={styles.reviewQuestionRow}>
                  <Ionicons
                    name="close-circle"
                    size={16}
                    color={COLORS.incorrect}
                  />
                  <Text style={styles.reviewQuestion} numberOfLines={2}>
                    {item.question.question}
                  </Text>
                </View>

                {/* User's Answer */}
                <View style={styles.reviewAnswerRow}>
                  <Text style={styles.reviewAnswerLabel}>Your answer:</Text>
                  <Text style={styles.reviewIncorrectAnswer}>
                    {item.answer?.selectedAnswer !== undefined
                      ? typeof item.answer.selectedAnswer === 'boolean'
                        ? item.answer.selectedAnswer
                          ? 'True'
                          : 'False'
                        : item.answer.selectedAnswer
                      : 'Skipped'}
                  </Text>
                </View>

                {/* Correct Answer */}
                <View style={styles.reviewAnswerRow}>
                  <Text style={styles.reviewAnswerLabel}>Correct answer:</Text>
                  <Text style={styles.reviewCorrectAnswer}>
                    {item.question.answer}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ============================================================
            PERFECT SCORE MESSAGE
        ============================================================ */}
        {incorrectQuestions.length === 0 && (
          <View style={styles.perfectBanner}>
            <Ionicons name="star" size={32} color={COLORS.medium} />
            <Text style={styles.perfectText}>
              Perfect Score! You got everything right!
            </Text>
          </View>
        )}

        {/* ============================================================
            ACTION BUTTONS
        ============================================================ */}
        <View style={styles.actionsContainer}>
          {/* Retake Quiz */}
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleRetakeQuiz}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={20} color={COLORS.primary} />
            <Text style={styles.secondaryButtonText}>Retake Quiz</Text>
          </TouchableOpacity>

          {/* Back to Home */}
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleBackToHome}
            activeOpacity={0.7}
          >
            <Ionicons name="home" size={20} color={COLORS.background} />
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.padding,
    paddingBottom: SPACING.xxxl,
  },

  // ============================================================
  // HEADER
  // ============================================================

  header: {
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  celebrationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.headline,
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.label,
  },

  // ============================================================
  // SCORE CIRCLE
  // ============================================================

  scoreCircleContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  scoreCircleOuter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 6,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: 42,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  scoreLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.label,
    marginTop: SPACING.xs,
  },
  scoreMessage: {
    ...TYPOGRAPHY.h3,
    color: COLORS.headline,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },

  // ============================================================
  // STATS ROW
  // ============================================================

  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    ...SHADOWS.sm,
  },
  correctCard: {
    borderColor: COLORS.correct + '40',
  },
  incorrectCard: {
    borderColor: COLORS.incorrect + '40',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginTop: SPACING.sm,
  },
  statLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.label,
    marginTop: SPACING.xs,
  },

  // ============================================================
  // REVIEW SECTION
  // ============================================================

  reviewSection: {
    marginBottom: SPACING.xl,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  reviewTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.headline,
  },
  reviewCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.incorrect,
  },
  reviewQuestionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  reviewQuestion: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.headline,
    flex: 1,
    fontWeight: '600',
  },
  reviewAnswerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.xs,
    paddingLeft: 24,
  },
  reviewAnswerLabel: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    marginRight: SPACING.sm,
    minWidth: 90,
  },
  reviewIncorrectAnswer: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.incorrect,
    flex: 1,
    textDecorationLine: 'line-through',
  },
  reviewCorrectAnswer: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.correct,
    flex: 1,
    fontWeight: '600',
  },

  // ============================================================
  // PERFECT BANNER
  // ============================================================

  perfectBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.medium + '20',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.medium,
  },
  perfectText: {
    ...TYPOGRAPHY.body,
    color: COLORS.medium,
    fontWeight: '600',
    flex: 1,
  },

  // ============================================================
  // ACTION BUTTONS
  // ============================================================

  actionsContainer: {
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: COMPONENT_SIZES.button.large.height,
    borderRadius: BORDER_RADIUS.button,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.primary,
  },
  primaryButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  secondaryButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default QuizSummaryScreen;