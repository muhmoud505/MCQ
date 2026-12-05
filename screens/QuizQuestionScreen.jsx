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

const QuizQuestionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { subjectId, subjectName, isDailyQuiz } = route.params || {};

  // STATE FROM STORE
  const quizQuestions = useAppStore((state) => state.quizQuestions);
  const currentQuizIndex = useAppStore((state) => state.currentQuizIndex);
  const quizAnswers = useAppStore((state) => state.quizAnswers);
  const quizStarted = useAppStore((state) => state.quizStarted);
  const quizCompleted = useAppStore((state) => state.quizCompleted);
  const submitReview = useAppStore((state) => state.submitReview);
  const getExplanation = useAppStore((state) => state.getExplanation); 
  
  const isLoading = useLoading();
  const fetchQuizQuestions = useAppStore((state) => state.fetchQuizQuestions);
  const startQuiz = useAppStore((state) => state.startQuiz);
  const answerQuestion = useAppStore((state) => state.answerQuestion);
  const nextQuestion = useAppStore((state) => state.nextQuestion);
  const completeQuiz = useAppStore((state) => state.completeQuiz);
  const resetQuiz = useAppStore((state) => state.resetQuiz);

  // DERIVED VALUES
  const currentQuestion = quizQuestions[currentQuizIndex] || null;
  const isLastQuestion = currentQuizIndex === quizQuestions.length - 1;

  // LOCAL STATE
  const [isRevealed, setIsRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [aiExplanation, setAiExplanation] = useState(null); 
  const [isExplaining, setIsExplaining] = useState(false);  

  // LOAD QUIZ ON MOUNT
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        startQuiz();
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

  // RESET STATE WHEN QUESTION CHANGES
  useEffect(() => {
    setIsRevealed(false);
    setSelectedOption(null);
    setAiExplanation(null); 
  }, [currentQuizIndex]);

  // HANDLERS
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

  const handleRevealAnswer = () => {
    setIsRevealed(true);
  };

  const handleSelectOption = (index) => {
    if (isRevealed) return;
    setSelectedOption(index);
    setIsRevealed(true); 
  };

  const handleSelectTrueFalse = (value) => {
    if (isRevealed) return;
    setSelectedOption(value);
    setIsRevealed(true); 
  };

  const handleSelfAssessment = (rating, isCorrect) => {
    const currentQ = quizQuestions[currentQuizIndex];

    if (currentQ) {
      submitReview(currentQ._id, rating, isCorrect);
    }
    
    answerQuestion(currentQuizIndex, rating, isCorrect, selectedOption);

    if (isLastQuestion) {
      completeQuiz();
      navigation.replace('QuizSummary', { subjectId, subjectName, isDailyQuiz });
    } else {
      nextQuestion();
    }
  };

  // ✅ AI EXPLANATION HANDLER
  const handleExplainMistake = async () => {
    if (!currentQuestion || selectedOption === null) return;
    
    const userAnswer = currentQuestion.options[selectedOption];
    const correctAnswer = currentQuestion.answer;

    if (userAnswer === correctAnswer) return; 

    setIsExplaining(true);
    try {
      const explanation = await getExplanation(
        currentQuestion.question,
        correctAnswer,
        userAnswer
      );
      setAiExplanation(explanation);
    } catch (error) {
      Alert.alert('AI Error', error.response?.data?.error || 'Could not generate explanation.');
    } finally {
      setIsExplaining(false);
    }
  };

  const isOptionCorrect = (optionIndex) => {
    if (!isRevealed) return false;
    return currentQuestion?.options[optionIndex] === currentQuestion?.answer;
  };

  const isOptionSelected = (optionIndex) => {
    return selectedOption === optionIndex;
  };

  // LOADING & EMPTY STATES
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

  const questionType = currentQuestion?.type || 'flashcard';
  const totalQuestions = quizQuestions.length;
  const currentNumber = currentQuizIndex + 1;
  const progress = (currentNumber / totalQuestions) * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
          <Ionicons name="close" size={24} color={COLORS.incorrect} />
          <Text style={styles.exitText}>Exit</Text>
        </TouchableOpacity>
        <Text style={styles.subjectName} numberOfLines={1}>
          {subjectName || 'Quiz'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* PROGRESS */}
      <View style={styles.progressSection}>
        <Text style={styles.progressText}>
          Question {currentNumber} of {totalQuestions}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* QUESTION CARD */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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

          {/* Code Snippet */}
          {currentQuestion?.codeSnippet && (
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>{currentQuestion.codeSnippet}</Text>
            </View>
          )}

          {/* FLASHCARD MODE */}
          {questionType === 'flashcard' && (
            <>
              {!isRevealed ? (
                <TouchableOpacity style={styles.revealButton} onPress={handleRevealAnswer}>
                  <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.revealButtonText}>Tap to Reveal Answer</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <View style={styles.answerSection}>
                    <Text style={styles.answerLabel}>ANSWER</Text>
                    <Text style={styles.answerText}>{currentQuestion.answer}</Text>
                  </View>

                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
                    </View>
                  )}

                  <View style={styles.assessmentSection}>
                    <Text style={styles.assessmentQuestion}>How well did you know this?</Text>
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

          {/* MCQ MODE */}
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
                          <Ionicons name="checkmark" size={16} color={COLORS.background} />
                        ) : showIncorrect ? (
                          <Ionicons name="close" size={16} color={COLORS.background} />
                        ) : (
                          <Text style={[styles.optionLetterText, selected && !isRevealed && styles.optionLetterTextSelected]}>
                            {String.fromCharCode(65 + index)}
                          </Text>
                        )}
                      </View>
                      <Text style={[styles.optionText, showCorrect && styles.optionTextCorrect, showIncorrect && styles.optionTextIncorrect]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {isRevealed && (
                <>
                  <View
                    style={[
                      styles.resultBanner,
                      selectedOption !== null && currentQuestion.options[selectedOption] === currentQuestion.answer
                        ? styles.resultBannerCorrect
                        : styles.resultBannerIncorrect,
                    ]}
                  >
                    <Ionicons
                      name={selectedOption !== null && currentQuestion.options[selectedOption] === currentQuestion.answer ? 'checkmark-circle' : 'close-circle'}
                      size={24}
                      color={COLORS.background}
                    />
                    <Text style={styles.resultBannerText}>
                      {selectedOption !== null && currentQuestion.options[selectedOption] === currentQuestion.answer ? 'Correct!' : 'Incorrect'}
                    </Text>
                  </View>

                  {/* ✅ AI EXPLAIN BUTTON */}
                  {selectedOption !== null && currentQuestion.options[selectedOption] !== currentQuestion.answer && (
                    <TouchableOpacity 
                      style={styles.aiExplainButton} 
                      onPress={handleExplainMistake}
                      disabled={isExplaining}
                    >
                      {isExplaining ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                      ) : (
                        <Text style={styles.aiExplainText}>✨ Explain Why I'm Wrong</Text>
                      )}
                    </TouchableOpacity>
                  )}

                  {/* ✅ AI EXPLANATION DISPLAY */}
                  {aiExplanation && (
                    <View style={styles.aiExplanationBox}>
                      <Text style={styles.aiExplanationLabel}>AI TUTOR:</Text>
                      <Text style={styles.aiExplanationText}>{aiExplanation}</Text>
                    </View>
                  )}

                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
                    </View>
                  )}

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
                      onPress={() => handleSelfAssessment(1, false)}
                    >
                      <Text style={styles.continueButtonText}>Continue</Text>
                      <Ionicons name="arrow-forward" size={20} color={COLORS.background} />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </>
          )}

          {/* TRUE / FALSE MODE */}
          {questionType === 'true_false' && (
            <>
              <View style={styles.trueFalseContainer}>
                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    selectedOption === true && !isRevealed && styles.trueButtonSelected,
                    isRevealed && currentQuestion.answer === 'True' && styles.trueButtonCorrect,
                    isRevealed && selectedOption === true && currentQuestion.answer !== 'True' && styles.trueButtonIncorrect,
                  ]}
                  onPress={() => handleSelectTrueFalse(true)}
                  disabled={isRevealed}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={32}
                    color={(selectedOption === true && !isRevealed) || (isRevealed && currentQuestion.answer === 'True') ? COLORS.background : COLORS.correct}
                  />
                  <Text style={[styles.trueFalseText, ((selectedOption === true && !isRevealed) || (isRevealed && currentQuestion.answer === 'True')) && styles.trueFalseTextSelected]}>
                    TRUE
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    selectedOption === false && !isRevealed && styles.falseButtonSelected,
                    isRevealed && currentQuestion.answer === 'False' && styles.falseButtonCorrect,
                    isRevealed && selectedOption === false && currentQuestion.answer !== 'False' && styles.falseButtonIncorrect,
                  ]}
                  onPress={() => handleSelectTrueFalse(false)}
                  disabled={isRevealed}
                >
                  <Ionicons
                    name="close-circle"
                    size={32}
                    color={(selectedOption === false && !isRevealed) || (isRevealed && currentQuestion.answer === 'False') ? COLORS.background : COLORS.incorrect}
                  />
                  <Text style={[styles.trueFalseText, ((selectedOption === false && !isRevealed) || (isRevealed && currentQuestion.answer === 'False')) && styles.trueFalseTextSelected]}>
                    FALSE
                  </Text>
                </TouchableOpacity>
              </View>

              {isRevealed && (
                <>
                  <View
                    style={[
                      styles.resultBanner,
                      (selectedOption === true && currentQuestion.answer === 'True') || (selectedOption === false && currentQuestion.answer === 'False')
                        ? styles.resultBannerCorrect
                        : styles.resultBannerIncorrect,
                    ]}
                  >
                    <Ionicons
                      name={(selectedOption === true && currentQuestion.answer === 'True') || (selectedOption === false && currentQuestion.answer === 'False') ? 'checkmark-circle' : 'close-circle'}
                      size={24}
                      color={COLORS.background}
                    />
                    <Text style={styles.resultBannerText}>
                      {(selectedOption === true && currentQuestion.answer === 'True') || (selectedOption === false && currentQuestion.answer === 'False') ? 'Correct!' : 'Incorrect'}
                    </Text>
                  </View>

                  {currentQuestion.explanation && (
                    <View style={styles.explanationSection}>
                      <Text style={styles.explanationLabel}>EXPLANATION</Text>
                      <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
                    </View>
                  )}

                  {(selectedOption === true && currentQuestion.answer === 'True') || (selectedOption === false && currentQuestion.answer === 'False') ? (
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
                      onPress={() => handleSelfAssessment(1, false)}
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  loadingText: { ...TYPOGRAPHY.body, color: COLORS.label, marginTop: SPACING.md },
  emptyTitle: { ...TYPOGRAPHY.h2, color: COLORS.headline, marginTop: SPACING.md },
  emptySubtitle: { ...TYPOGRAPHY.body, color: COLORS.label, marginTop: SPACING.sm, textAlign: 'center' },
  emptyButton: { marginTop: SPACING.xl, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.button },
  emptyButtonText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.background, fontWeight: '600' },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.padding, paddingVertical: SPACING.md },
  exitButton: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  exitText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.incorrect, fontWeight: '600' },
  subjectName: { ...TYPOGRAPHY.bodyMedium, color: COLORS.label, flex: 1, textAlign: 'center' },
  headerRight: { width: 60 },

  progressSection: { paddingHorizontal: SPACING.padding, marginBottom: SPACING.lg },
  progressText: { ...TYPOGRAPHY.label, color: COLORS.label, textAlign: 'center', marginBottom: SPACING.sm },
  progressBar: { height: 6, backgroundColor: COLORS.divider, borderRadius: BORDER_RADIUS.sm, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.sm },

  scrollContent: { paddingHorizontal: SPACING.padding, paddingBottom: SPACING.xl },
  questionCard: { backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, ...SHADOWS.sm },
  difficultyBadge: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.pill, marginBottom: SPACING.lg },
  difficultyDot: { width: 8, height: 8, borderRadius: 4 },
  difficultyText: { ...TYPOGRAPHY.labelSmall, color: COLORS.label, fontWeight: '700', letterSpacing: 0.5 },
  questionText: { ...TYPOGRAPHY.question, color: COLORS.headline, marginBottom: SPACING.lg },

  codeBlock: { backgroundColor: COLORS.codeBackground, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
  codeText: { ...TYPOGRAPHY.code, color: COLORS.primary },

  revealButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.lg, backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.primary, borderStyle: 'dashed' },
  revealButtonText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.primary, fontWeight: '600' },

  answerSection: { backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.md, borderLeftWidth: 4, borderLeftColor: COLORS.correct },
  answerLabel: { ...TYPOGRAPHY.labelBold, color: COLORS.correct, marginBottom: SPACING.sm, letterSpacing: 1 },
  answerText: { ...TYPOGRAPHY.body, color: COLORS.headline, lineHeight: 24 },

  explanationSection: { backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.md, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  explanationLabel: { ...TYPOGRAPHY.labelBold, color: COLORS.primary, marginBottom: SPACING.sm, letterSpacing: 1 },
  explanationText: { ...TYPOGRAPHY.bodySmall, color: COLORS.headline, lineHeight: 22 },

  resultBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.md },
  resultBannerCorrect: { backgroundColor: COLORS.correct },
  resultBannerIncorrect: { backgroundColor: COLORS.incorrect },
  resultBannerText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.background, fontWeight: '700' },

  optionsContainer: { gap: SPACING.sm, marginTop: SPACING.md, marginBottom: SPACING.md },
  optionButton: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.divider },
  optionButtonSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.card },
  optionButtonCorrect: { borderColor: COLORS.correct, backgroundColor: COLORS.correct + '20' },
  optionButtonIncorrect: { borderColor: COLORS.incorrect, backgroundColor: COLORS.incorrect + '20' },
  optionLetter: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.divider },
  optionLetterSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  optionLetterCorrect: { backgroundColor: COLORS.correct, borderColor: COLORS.correct },
  optionLetterIncorrect: { backgroundColor: COLORS.incorrect, borderColor: COLORS.incorrect },
  optionLetterText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.label, fontWeight: '700' },
  optionLetterTextSelected: { color: COLORS.background },
  optionText: { ...TYPOGRAPHY.body, color: COLORS.headline, flex: 1 },
  optionTextCorrect: { color: COLORS.correct, fontWeight: '600' },
  optionTextIncorrect: { color: COLORS.incorrect },

  trueFalseContainer: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md, marginBottom: SPACING.md },
  trueFalseButton: { flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.xl, backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, borderWidth: 2, borderColor: COLORS.divider },
  trueButtonSelected: { backgroundColor: COLORS.correct, borderColor: COLORS.correct },
  falseButtonSelected: { backgroundColor: COLORS.incorrect, borderColor: COLORS.incorrect },
  trueButtonCorrect: { backgroundColor: COLORS.correct, borderColor: COLORS.correct },
  falseButtonCorrect: { backgroundColor: COLORS.correct, borderColor: COLORS.correct },
  trueButtonIncorrect: { backgroundColor: COLORS.incorrect, borderColor: COLORS.incorrect },
  falseButtonIncorrect: { backgroundColor: COLORS.incorrect, borderColor: COLORS.incorrect },
  trueFalseText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.headline, fontWeight: '700' },
  trueFalseTextSelected: { color: COLORS.background },

  assessmentSection: { marginTop: SPACING.lg },
  assessmentQuestion: { ...TYPOGRAPHY.body, color: COLORS.label, textAlign: 'center', marginBottom: SPACING.md, fontStyle: 'italic' },
  srsGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.xs, marginTop: SPACING.sm },
  srsButton: { flex: 1, borderWidth: 1, borderRadius: BORDER_RADIUS.sm, paddingVertical: SPACING.sm, alignItems: 'center', backgroundColor: COLORS.background },
  srsButtonText: { ...TYPOGRAPHY.labelBold, fontSize: 12 },

  continueButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, height: COMPONENT_SIZES.button.large.height, backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.button, marginTop: SPACING.md, ...SHADOWS.primary },
  continueButtonText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.background, fontWeight: '700' },

  // ✅ AI STYLES
  aiExplainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '15', 
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  aiExplainText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
    fontWeight: '600',
  },
  aiExplanationBox: {
    backgroundColor: COLORS.background,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  aiExplanationLabel: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  aiExplanationText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.headline,
    lineHeight: 22,
  },
});

export default QuizQuestionScreen;
