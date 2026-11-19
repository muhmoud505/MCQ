import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../utils/colors';

const DIFFICULTY_COLORS = {
  easy: COLORS.easy,
  medium: COLORS.medium,
  hard: COLORS.hard,
};

const QuestionListItem = ({ question, onPress, onDelete }) => {
  // ✅ Safety check: Ensure question data exists
  if (!question) return null;

  const difficulty = question.difficulty || 'medium';
  const color = DIFFICULTY_COLORS[difficulty];

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        {/* Question Row */}
        <View style={styles.questionRow}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.question} numberOfLines={2}>
            {question.question}
          </Text>
        </View>

        {/* Answer Preview */}
        <Text style={styles.answerPreview} numberOfLines={1}>
          {question.answer || 'No answer provided'}
        </Text>

        {/* Delete Button */}
        {onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={onDelete}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="flame" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    marginBottom: SPACING.xs,
  },
  cardContent: {
    gap: SPACING.xs,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  question: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.headline,
    flex: 1,
    fontWeight: '600',
  },
  answerPreview: {
    ...TYPOGRAPHY.label,
    color: COLORS.label,
    marginLeft: SPACING.sm + 8,
  },
  deleteButton: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.sm,
    padding: SPACING.xs,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
  },
});

export default QuestionListItem;