import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import useAppStore, { useLoading } from '../utils/useAppStore';
import COLORS, {
  BORDER_RADIUS,
  COMPONENT_SIZES,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../utils/colors';

// ============================================================
// QUIZ QUESTION SCREEN
// ============================================================

const QuizQuestionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { subjectId, subjectName, isDailyQuiz } = route.params || {};

  // ============================================================
  // STATE FROM STORE (Individual selectors - NO infinite loop)
  // ============================================================

  const quizQuestions = useAppStore((state) => state.quizQuestions);
  const currentQuizIndex = useAppStore((state) => state.currentQuizIndex);
  const quizAnswers = useAppStore((state) => state.quizAnswers);
  const quizStarted = useAppStore((state) => state.quizStarted);
  const quizCompleted = useAppStore((state) => state.quizCompleted);
  const submitReview=useAppStore((state)=>state.submitReview)
  const isLoading = useLoading();
  const fetchQuizQuestions = useAppStore((state) => state.fetchQuizQuestions);
  const startQuiz = useAppStore((state) => state.startQuiz);
  const answerQuestion = useAppStore((state) => state.answerQuestion);
  const nextQuestion = useAppStore((state) => state.nextQuestion);
  const completeQuiz = useAppStore((state) => state.completeQuiz);
  const resetQuiz = useAppStore((state) => state.resetQuiz);

  // ============================================================
  // DERIVED VALUES (computed here, not in selector)
  // ============================================================

  const currentQuestion = quizQuestions[currentQuizIndex] || null;
  const isLastQuestion = currentQuizIndex === quizQuestions.length - 1;

  // ============================================================
  // LOCAL STATE
  // ============================================================

  const [isRevealed, setIsRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  // ============================================================
  // LOAD QUIZ ON MOUNT
  // ============================================================

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        startQuiz();
        // Daily quiz questions are already loaded by fetchDailyQuizQuestions
        if (!isDailyQuiz) {
          await fetchQuizQuestions(subjectId, 10);
        }
      } catch (error) {
        console.error('❌ Failed to load quiz:', error);
        Alert.alert('Error', 'Failed to load quiz questions', [
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    };
    loadQuiz();
  }, [subjectId, isDailyQuiz]);

  // ============================================================
  // RESET STATE WHEN QUESTION CHANGES
  // ============================================================

  useEffect(() => {
    setIsRevealed(false);
    setSelectedOption(null);
  }, [currentQuizIndex]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleExit = () => {
    Alert.alert(
      'Exit Quiz?',
      'Your progress will be lost. Are you sure?',
      [
        { text: 'Keep Playing', style: 'cancel' },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => {
            resetQuiz();
            navigation.goBack();
          },
        },
      ]
    );
  };

  // Flashcard: tap to reveal
  const handleRevealAnswer = () => {
    setIsRevealed(true);
  };

  // MCQ: select option
  const handleSelectOption = (index) => {
    if (isRevealed) return;
    setSelectedOption(index);
     setIsRevealed(true); 
  };

  // True/False: select
  const handleSelectTrueFalse = (value) => {
    if (isRevealed) return;
    setSelectedOption(value);
    setIsRevealed(true); // ✅ ADD THIS LINE
  };
                                                                                                                                                                                                          
  // Self-assessment (Correct / Incorrect)
 const handleSelfAssessment = (rating, isCorrect) => {
    const currentQ = quizQuestions[currentQuizIndex];

    if (currentQ) {
      submitReview(currentQ._id, rating, isCorrect);
    }
    
    answerQuestion(currentQuizIndex, rating,isCorrect, selectedOption);

    if (isLastQuestion) {
      completeQuiz();
      navigation.replace('QuizSummary', { subjectId, subjectName, isDailyQuiz });
    } else {
      nextQuestion();
    }
  };

  // Determine if MCQ option is correct (after reveal)
  const isOptionCorrect = (optionIndex) => {
    if (!isRevealed) return false;
    return currentQuestion?.options[optionIndex] === currentQuestion?.answer;
  };

  const isOptionSelected = (optionIndex) => {
    return selectedOption === optionIndex;
  };

  // ============================================================
  // LOADING STATE
  // ============================================================

  if (isLoading && quizQuestions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading quiz...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ============================================================
  // NO QUESTIONS STATE
  // ============================================================

  if (quizQuestions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Ionicons name="help-circle-outline" size={64} color={COLORS.label} />
          <Text style={styles.emptyTitle}>No Questions</Text>
          <Text style={styles.emptySubtitle}>
            This subject doesn't have any questions yet.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.emptyButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================

  const questionType = currentQuestion?.type || 'flashcard';
  const totalQuestions = quizQuestions.length;
  const currentNumber = currentQuizIndex + 1;
  const progress = (currentNumber / totalQuestions) * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ============================================================
          HEADER
      ============================================================ */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.exitButton}
          onPress={handleExit}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={24} color={COLORS.incorrect} />
          <Text style={styles.exitText}>Exit</Text>
        </TouchableOpacity>

        <Text style={styles.subjectName} numberOfLines={1}>
          {subjectName || 'Quiz'}
        </Text>

        <View style={styles.headerRight} />
      </View>

      {/* ============================================================
          PROGRESS
      ============================================================ */}
      <View style={styles.progressSection}>
        <Text style={styles.progressText}>
          Question {currentNumber} of {totalQuestions}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* ============================================================
          QUESTION CARD
      ============================================================ */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionCard}>
          {/* Difficulty Badge */}
          <View style={styles.difficultyBadge}>
            <View
              style={[
                styles.difficultyDot,
                {
                  backgroundColor:
                    currentQuestion?.difficulty === 'easy'
                      ? COLORS.easy
                      : currentQuestion?.difficulty === 'medium'
                      ? COLORS.medium
                      : COLORS.hard,
                },
              ]}
            />
            <Text style={styles.difficultyText}>
              {currentQuestion?.difficulty?.toUpperCase() || 'MEDIUM'}
            </Text>
          </View>

          {/* Question Text */}
          <Text style={styles.questionText}>{currentQuestion?.question}</Text>

          {/* Code Snippet (if exists) */}
          {currentQuestion?.codeSnippet && (
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>{currentQuestion.codeSnippet}</Text>
            </View>
          )}

          {/* ============================================================
              FLASHCARD MODE
          ============================================================ */}
          {questionType === 'flashcard' && (
            <>
              {!isRevealed ? (
                <TouchableOpacity
                  style={styles.revealButton}
                  onPress={handleRevealAnswer}
                  activeOpacity={0.7}
                >
                  <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.revealButtonText}>Tap to Reveal Answer</Text>
                </TouchableOpacity>
              ) : (
                <>
                  {/* Answer */}
                  <View style={styles.answerSection}>
                    <Text style={styles.answerLabel}>ANSWER</Text>
                    <Text style={styles.answerText}>{currentQuestion.answer}</Text>
                  </View>

                  {/* Explanation */}
                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>
                        {currentQuestion.explanation}
                      </Text>
                    </View>
                  )}

                  {/* ============================================================
                      ✅ SELF-ASSESSMENT - "Did you know the answer?"
                  ============================================================ */}
                                    <View style={styles.assessmentSection}>
                    <Text style={styles.assessmentQuestion}>
                      How well did you know this?
                    </Text>

                    <View style={styles.srsGrid}>
                                         <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.incorrect }]} onPress={() => handleSelfAssessment(1, false)}>
                        <Text style={[styles.srsButtonText, { color: COLORS.incorrect }]}>Again</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.medium }]} onPress={() => handleSelfAssessment(2, false)}>
                        <Text style={[styles.srsButtonText, { color: COLORS.medium }]}>Hard</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.correct }]} onPress={() => handleSelfAssessment(3, true)}>
                        <Text style={[styles.srsButtonText, { color: COLORS.correct }]}>Good</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.primary }]} onPress={() => handleSelfAssessment(4, true)}>
                        <Text style={[styles.srsButtonText, { color: COLORS.primary }]}>Easy</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}
            </>
          )}

          {/* ============================================================
              MCQ MODE
          ============================================================ */}
          {questionType === 'multiple_choice' && (
            <>
              <View style={styles.optionsContainer}>
                {currentQuestion?.options?.map((option, index) => {
                  const selected = isOptionSelected(index);
                  const correct = isOptionCorrect(index);
                  const showCorrect = isRevealed && correct;
                  const showIncorrect = isRevealed && selected && !correct;

                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionButton,
                        selected && !isRevealed && styles.optionButtonSelected,
                        showCorrect && styles.optionButtonCorrect,
                        showIncorrect && styles.optionButtonIncorrect,
                      ]}
                      onPress={() => handleSelectOption(index)}
                      disabled={isRevealed}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.optionLetter,
                          selected && !isRevealed && styles.optionLetterSelected,
                          showCorrect && styles.optionLetterCorrect,
                          showIncorrect && styles.optionLetterIncorrect,
                        ]}
                      >
                        {showCorrect ? (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={COLORS.background}
                          />
                        ) : showIncorrect ? (
                          <Ionicons
                            name="close"
                            size={16}
                            color={COLORS.background}
                          />
                        ) : (
                          <Text
                            style={[
                              styles.optionLetterText,
                              selected &&
                                !isRevealed &&
                                styles.optionLetterTextSelected,
                            ]}
                          >
                            {String.fromCharCode(65 + index)}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.optionText,
                          showCorrect && styles.optionTextCorrect,
                          showIncorrect && styles.optionTextIncorrect,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Answer Reveal for MCQ */}
              {isRevealed && (
                <>
                  {/* Result Banner */}
                  <View
                    style={[
                      styles.resultBanner,
                      selectedOption !== null &&
                      currentQuestion.options[selectedOption] ===
                        currentQuestion.answer
                        ? styles.resultBannerCorrect
                        : styles.resultBannerIncorrect,
                    ]}
                  >
                    <Ionicons
                      name={
                        selectedOption !== null &&
                        currentQuestion.options[selectedOption] ===
                          currentQuestion.answer
                          ? 'checkmark-circle'
                          : 'close-circle'
                      }
                      size={24}
                      color={COLORS.background}
                    />
                    <Text style={styles.resultBannerText}>
                      {selectedOption !== null &&
                      currentQuestion.options[selectedOption] ===
                        currentQuestion.answer
                        ? 'Correct!'
                        : 'Incorrect'}
                    </Text>
                  </View>

                  {/* Explanation */}
                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>
                        {currentQuestion.explanation}
                      </Text>
                    </View>
                  )}

                                    {/* If they got it right, ask for rating. If wrong, just continue. */}
                  {selectedOption !== null && currentQuestion.options[selectedOption] === currentQuestion.answer ? (
                    <View style={styles.assessmentSection}>
                      <Text style={styles.assessmentQuestion}>Rate your confidence:</Text>
                      <View style={styles.srsGrid}>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.medium }]} onPress={() => handleSelfAssessment(2, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.medium }]}>Hard</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.correct }]} onPress={() => handleSelfAssessment(3, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.correct }]}>Good</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.primary }]} onPress={() => handleSelfAssessment(4, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.primary }]}>Easy</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.continueButton, { backgroundColor: COLORS.incorrect }]}
                      onPress={() => handleSelfAssessment(1, false)} // Automatically rate as "Again"
                    >
                      <Text style={styles.continueButtonText}>Continue</Text>
                      <Ionicons name="arrow-forward" size={20} color={COLORS.background} />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </>
          )}

          {/* ============================================================
              TRUE / FALSE MODE
          ============================================================ */}
          {questionType === 'true_false' && (
            <>
              <View style={styles.trueFalseContainer}>
                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    selectedOption === true &&
                      !isRevealed &&
                      styles.trueButtonSelected,
                    isRevealed &&
                      currentQuestion.answer === 'True' &&
                      styles.trueButtonCorrect,
                    isRevealed &&
                      selectedOption === true &&
                      currentQuestion.answer !== 'True' &&
                      styles.trueButtonIncorrect,
                  ]}
                  onPress={() => handleSelectTrueFalse(true)}
                  disabled={isRevealed}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={32}
                    color={
                      (selectedOption === true && !isRevealed) ||
                      (isRevealed && currentQuestion.answer === 'True')
                        ? COLORS.background
                        : COLORS.correct
                    }
                  />
                  <Text
                    style={[
                      styles.trueFalseText,
                      ((selectedOption === true && !isRevealed) ||
                        (isRevealed && currentQuestion.answer === 'True')) &&
                        styles.trueFalseTextSelected,
                    ]}
                  >
                    TRUE
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    selectedOption === false &&
                      !isRevealed &&
                      styles.falseButtonSelected,
                    isRevealed &&
                      currentQuestion.answer === 'False' &&
                      styles.falseButtonCorrect,
                    isRevealed &&
                      selectedOption === false &&
                      currentQuestion.answer !== 'False' &&
                      styles.falseButtonIncorrect,
                  ]}
                  onPress={() => handleSelectTrueFalse(false)}
                  disabled={isRevealed}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="close-circle"
                    size={32}
                    color={
                      (selectedOption === false && !isRevealed) ||
                      (isRevealed && currentQuestion.answer === 'False')
                        ? COLORS.background
                        : COLORS.incorrect
                    }
                  />
                  <Text
                    style={[
                      styles.trueFalseText,
                      ((selectedOption === false && !isRevealed) ||
                        (isRevealed && currentQuestion.answer === 'False')) &&
                        styles.trueFalseTextSelected,
                    ]}
                  >
                    FALSE
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Answer Reveal for True/False */}
              {isRevealed && (
                <>
                  {/* Result Banner */}
                  <View
                    style={[
                      styles.resultBanner,
                      (selectedOption === true &&
                        currentQuestion.answer === 'True') ||
                        (selectedOption === false &&
                          currentQuestion.answer === 'False')
                        ? styles.resultBannerCorrect
                        : styles.resultBannerIncorrect,
                    ]}
                  >
                    <Ionicons
                      name={
                        (selectedOption === true &&
                          currentQuestion.answer === 'True') ||
                        (selectedOption === false &&
                          currentQuestion.answer === 'False')
                          ? 'checkmark-circle'
                          : 'close-circle'
                      }
                      size={24}
                      color={COLORS.background}
                    />
                    <Text style={styles.resultBannerText}>
                      {(selectedOption === true &&
                        currentQuestion.answer === 'True') ||
                      (selectedOption === false &&
                        currentQuestion.answer === 'False')
                        ? 'Correct!'
                        : 'Incorrect'}
                    </Text>
                  </View>

                  {/* Explanation */}
                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>
                        {currentQuestion.explanation}
                      </Text>
                    </View>
                  )}

                                   {/* If they got it right, ask for rating. If wrong, just continue. */}
                  {(selectedOption === true && currentQuestion.answer === 'True') ||
                   (selectedOption === false && currentQuestion.answer === 'False') ? (
                    <View style={styles.assessmentSection}>
                      <Text style={styles.assessmentQuestion}>Rate your confidence:</Text>
                      <View style={styles.srsGrid}>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.medium }]} onPress={() => handleSelfAssessment(2, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.medium }]}>Hard</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.correct }]} onPress={() => handleSelfAssessment(3, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.correct }]}>Good</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.srsButton, { borderColor: COLORS.primary }]} onPress={() => handleSelfAssessment(4, true)}>
                          <Text style={[styles.srsButtonText, { color: COLORS.primary }]}>Easy</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.continueButton, { backgroundColor: COLORS.incorrect }]}
                      onPress={() => handleSelfAssessment(1, false)} // Automatically rate as "Again"
                    >
                      <Text style={styles.continueButtonText}>Continue</Text>
                      <Ionicons name="arrow-forward" size={20} color={COLORS.background} />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </>
          )}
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.label,
    marginTop: SPACING.md,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.headline,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.label,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.button,
  },
  emptyButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '600',
  },

  // ============================================================
  // HEADER
  // ============================================================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.padding,
    paddingVertical: SPACING.md,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  exitText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.incorrect,
    fontWeight: '600',
  },
  subjectName: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.label,
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    width: 60,
  },

  // ============================================================
  // PROGRESS
  // ============================================================

  progressSection: {
    paddingHorizontal: SPACING.padding,
    marginBottom: SPACING.lg,
  },
  progressText: {
    ...TYPOGRAPHY.label,
    color: COLORS.label,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
  },

  // ============================================================
  // SCROLL
  // ============================================================

  scrollContent: {
    paddingHorizontal: SPACING.padding,
    paddingBottom: SPACING.xl,
  },

  // ============================================================
  // QUESTION CARD
  // ============================================================

  questionCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    ...SHADOWS.sm,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.pill,
    marginBottom: SPACING.lg,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  difficultyText: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  questionText: {
    ...TYPOGRAPHY.question,
    color: COLORS.headline,
    marginBottom: SPACING.lg,
  },

  // ============================================================
  // CODE BLOCK
  // ============================================================

  codeBlock: {
    backgroundColor: COLORS.codeBackground,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  codeText: {
    ...TYPOGRAPHY.code,
    color: COLORS.primary,
  },

  // ============================================================
  // FLASHCARD REVEAL
  // ============================================================

  revealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  revealButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
    fontWeight: '600',
  },

  // ============================================================
  // ANSWER SECTION
  // ============================================================

  answerSection: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.correct,
  },
  answerLabel: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.correct,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  answerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.headline,
    lineHeight: 24,
  },

  // ============================================================
  // EXPLANATION
  // ============================================================

  explanationSection: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  explanationLabel: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  explanationText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.headline,
    lineHeight: 22,
  },

  // ============================================================
  // RESULT BANNER
  // ============================================================

  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  resultBannerCorrect: {
    backgroundColor: COLORS.correct,
  },
  resultBannerIncorrect: {
    backgroundColor: COLORS.incorrect,
  },
  resultBannerText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '700',
  },

  // ============================================================
  // MCQ OPTIONS
  // ============================================================

  optionsContainer: {
    gap: SPACING.sm,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  optionButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.card,
  },
  optionButtonCorrect: {
    borderColor: COLORS.correct,
    backgroundColor: COLORS.correct + '20',
  },
  optionButtonIncorrect: {
    borderColor: COLORS.incorrect,
    backgroundColor: COLORS.incorrect + '20',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  optionLetterSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionLetterCorrect: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  optionLetterIncorrect: {
    backgroundColor: COLORS.incorrect,
    borderColor: COLORS.incorrect,
  },
  optionLetterText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.label,
    fontWeight: '700',
  },
  optionLetterTextSelected: {
    color: COLORS.background,
  },
  optionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.headline,
    flex: 1,
  },
  optionTextCorrect: {
    color: COLORS.correct,
    fontWeight: '600',
  },
  optionTextIncorrect: {
    color: COLORS.incorrect,
  },

  // ============================================================
  // TRUE / FALSE
  // ============================================================

  trueFalseContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  trueFalseButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.divider,
  },
  trueButtonSelected: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  falseButtonSelected: {
    backgroundColor: COLORS.incorrect,
    borderColor: COLORS.incorrect,
  },
  trueButtonCorrect: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  falseButtonCorrect: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  trueButtonIncorrect: {
    backgroundColor: COLORS.incorrect,
    borderColor: COLORS.incorrect,
  },
  falseButtonIncorrect: {
    backgroundColor: COLORS.incorrect,
    borderColor: COLORS.incorrect,
  },
  trueFalseText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.headline,
    fontWeight: '700',
  },
  trueFalseTextSelected: {
    color: COLORS.background,
  },

  // ============================================================
  // SELF ASSESSMENT (FLASHCARD)
  // ============================================================

  assessmentSection: {
    marginTop: SPACING.lg,
  },
  assessmentQuestion: {
    ...TYPOGRAPHY.body,
    color: COLORS.label,
    textAlign: 'center',
    marginBottom: SPACING.md,
    fontStyle: 'italic',
  },
  assessmentContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  assessmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: COMPONENT_SIZES.button.medium.height,
    borderRadius: BORDER_RADIUS.button,
  },
  noButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.incorrect,
  },
  noButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.incorrect,
    fontWeight: '600',
  },
  yesButton: {
    backgroundColor: COLORS.correct,
  },
  yesButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '600',
  },

  // ============================================================
  // CONTINUE BUTTON (for MCQ/True-False)
  // ============================================================

  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: COMPONENT_SIZES.button.large.height,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.button,
    marginTop: SPACING.md,
    ...SHADOWS.primary,
  },
  continueButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '700',
  },
    srsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  srsButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  srsButtonText: {
    ...TYPOGRAPHY.labelBold,
    fontSize: 12,
  },
});

export default QuizQuestionScreen;