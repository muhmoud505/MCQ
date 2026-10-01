import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import useAppStore, { useSubjects } from '../utils/useAppStore';
import COLORS, {
  BORDER_RADIUS,
  COMPONENT_SIZES,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../utils/colors';
import { responsiveHeight } from '../utils/responsive';

// ============================================================
// CONSTANTS
// ============================================================

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', color: COLORS.easy, icon: '🌱' },
  { value: 'medium', label: 'Medium', color: COLORS.medium, icon: '⚡' },
  { value: 'hard', label: 'Hard', color: COLORS.hard, icon: '🔥' },
];

const QUESTION_TYPES = [
  { value: 'flashcard', label: 'Flashcard' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'true_false', label: 'True/False' },
];

const CODE_LANGUAGES = [
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'C',
  'TypeScript',
  'Go',
  'Rust',
  'SQL',
  'Other',
];

// ============================================================
// ADD QUESTION SCREEN
// ============================================================

const AddQuestionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { subjectId, subjectName } = route.params || {};

  // ============================================================
  // STATE FROM STORE
  // ============================================================

  const subjects = useSubjects();
  
  const createNewQuestion = useAppStore((state) => state.createNewQuestion);
  const fetchQuestions = useAppStore((state) => state.fetchQuestions);
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);
  const isLoading = useAppStore((state) => state.isLoading);

  // ============================================================
  // LOCAL STATE
  // ============================================================

  // Form fields
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjectId || '');
  const [question, setQuestion] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionType, setQuestionType] = useState('flashcard');

  // Flashcard answer
  const [answer, setAnswer] = useState('');
  const [explanation, setExplanation] = useState('');

  // Multiple choice options
  const [options, setOptions] = useState([
    { id: 'A', text: '', isCorrect: true },
    { id: 'B', text: '', isCorrect: false },
    { id: 'C', text: '', isCorrect: false },
    { id: 'D', text: '', isCorrect: false },
  ]);

  // True/False answer
  const [trueFalseAnswer, setTrueFalseAnswer] = useState(null); // true or false

  // Code snippet
  const [includeCode, setIncludeCode] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('JavaScript');

  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  // ============================================================
  // VALIDATION
  // ============================================================

  const isFormValid = () => {
    if (!selectedSubjectId) return false;
    if (!question.trim()) return false;

    if (questionType === 'flashcard') {
      return answer.trim().length > 0;
    }

    if (questionType === 'multiple_choice') {
      const filledOptions = options.filter((o) => o.text.trim());
      const hasCorrect = options.some((o) => o.text.trim() && o.isCorrect);
      return filledOptions.length >= 2 && hasCorrect;
    }

    if (questionType === 'true_false') {
      return trueFalseAnswer !== null;
    }

    return false;
  };

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleOptionTextChange = (optionId, text) => {
    setOptions((prev) =>
      prev.map((o) => (o.id === optionId ? { ...o, text } : o))
    );
  };

  const handleSetCorrectOption = (optionId) => {
    setOptions((prev) =>
      prev.map((o) => ({ ...o, isCorrect: o.id === optionId }))
    );
  };

const handleAddOption = () => {
  if (options.length >= 6) {
    Alert.alert('Limit Reached', 'Maximum 6 options allowed');
    return;
  }

  // Find the first unused letter A-Z
  const usedIds = options.map((o) => o.id);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let nextId = null;

  for (const letter of alphabet) {
    if (!usedIds.includes(letter)) {
      nextId = letter;
      break;
    }
  }

  // ✅ Add the new option
  if (nextId) {
    setOptions((prev) => [
      ...prev,
      { id: nextId, text: '', isCorrect: false },
    ]);
  }
};
  const handleRemoveOption = (optionId) => {
  if (options.length <= 2) {
    Alert.alert('Minimum Required', 'At least 2 options are needed');
    return;
  }
  setOptions((prev) => prev.filter((o) => o.id !== optionId));
};

  const handleSave = async () => {
    if (!isFormValid()) {
      Alert.alert('Incomplete', 'Please fill in all required fields');
      return;
    }

    try {
      setIsSaving(true);

      // Build the question data based on type
      let questionData = {
        subjectId: selectedSubjectId,
        question: question.trim(),
        difficulty,
        type: questionType,
      };

      if (questionType === 'flashcard') {
        questionData.answer = answer.trim();
        questionData.explanation = explanation.trim();
      } else if (questionType === 'multiple_choice') {
        const filledOptions = options.filter((o) => o.text.trim());
        questionData.options = filledOptions.map((o) => o.text.trim());
        questionData.answer = filledOptions.find((o) => o.isCorrect)?.text || '';
        questionData.correctOptionIndex = filledOptions.findIndex((o) => o.isCorrect);
        questionData.explanation = explanation.trim();
      } else if (questionType === 'true_false') {
        questionData.answer = trueFalseAnswer ? 'True' : 'False';
        questionData.correctAnswer = trueFalseAnswer;
        questionData.explanation = explanation.trim();
      }

      if (includeCode && codeSnippet.trim()) {
        questionData.codeSnippet = codeSnippet.trim();
        questionData.codeLanguage = codeLanguage;
      }

      // Save
      await createNewQuestion(questionData);
      await fetchQuestions(selectedSubjectId);
      await fetchSubjects();

      // Go back
      navigation.goBack();
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save question');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    const hasData = question.trim() || answer.trim() || codeSnippet.trim();

    if (hasData) {
      Alert.alert(
        'Discard Question?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  // ============================================================
  // RENDER HELPERS
  // ============================================================

  const selectedSubject = subjects.find((s) => s._id === selectedSubjectId);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ============================================================
              SUBJECT SELECTOR
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>SUBJECT</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowSubjectPicker(!showSubjectPicker)}
              activeOpacity={0.7}
            >
              <Ionicons name="book-outline" size={20} color={COLORS.primary} />
              <Text style={styles.pickerText}>
                {selectedSubject?.name || 'Select a subject...'}
              </Text>
              <Ionicons
                name={showSubjectPicker ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.label}
              />
            </TouchableOpacity>

            {showSubjectPicker && (
              <View style={styles.pickerDropdown}>
                {subjects.map((subject) => (
                  <TouchableOpacity
                    key={subject._id}
                    style={[
                      styles.pickerOption,
                      selectedSubjectId === subject._id && styles.pickerOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedSubjectId(subject._id);
                      setShowSubjectPicker(false);
                    }}
                  >
                    <Text style={styles.pickerOptionIcon}>{subject.icon}</Text>
                    <Text style={styles.pickerOptionText}>{subject.name}</Text>
                    {selectedSubjectId === subject._id && (
                      <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* ============================================================
              QUESTION INPUT
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>QUESTION</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter the question prompt..."
              placeholderTextColor={COLORS.label}
              value={question}
              onChangeText={setQuestion}
              multiline
              numberOfLines={3}
              maxLength={300}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{question.length}/300</Text>
          </View>

          {/* ============================================================
              DIFFICULTY SELECTOR
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>DIFFICULTY</Text>
            <View style={styles.segmentedControl}>
              {DIFFICULTIES.map((d) => (
                <TouchableOpacity
                  key={d.value}
                  style={[
                    styles.segment,
                    difficulty === d.value && {
                      backgroundColor: d.color,
                    },
                  ]}
                  onPress={() => setDifficulty(d.value)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.segmentIcon}>{d.icon}</Text>
                  <Text
                    style={[
                      styles.segmentText,
                      difficulty === d.value && styles.segmentTextActive,
                    ]}
                  >
                    {d.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ============================================================
              QUESTION TYPE SELECTOR
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>QUESTION TYPE</Text>
            <View style={styles.segmentedControl}>
              {QUESTION_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[
                    styles.segment,
                    questionType === t.value && styles.segmentActive,
                  ]}
                  onPress={() => setQuestionType(t.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      questionType === t.value && styles.segmentTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ============================================================
              DYNAMIC ANSWER INPUT BASED ON TYPE
          ============================================================ */}

          {/* FLASHCARD */}
          {questionType === 'flashcard' && (
            <View style={styles.section}>
              <Text style={styles.label}>ANSWER</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter the correct answer or explanation..."
                placeholderTextColor={COLORS.label}
                value={answer}
                onChangeText={setAnswer}
                multiline
                numberOfLines={5}
                maxLength={500}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{answer.length}/500</Text>

              <Text style={[styles.label, { marginTop: SPACING.md }]}>
                EXPLANATION (OPTIONAL)
              </Text>
              <TextInput
                style={[styles.input, styles.textAreaSmall]}
                placeholder="Add more context..."
                placeholderTextColor={COLORS.label}
                value={explanation}
                onChangeText={setExplanation}
                multiline
                numberOfLines={3}
                maxLength={300}
                textAlignVertical="top"
              />
            </View>
          )}

          {/* MULTIPLE CHOICE */}
          {questionType === 'multiple_choice' && (
            <View style={styles.section}>
              <Text style={styles.label}>OPTIONS</Text>
              <Text style={styles.hint}>
                Tap the circle to mark the correct answer
              </Text>

              {options.map((option) => (
                <View key={option.id} style={styles.optionRow}>
                  <TouchableOpacity
                    style={[
                      styles.optionCircle,
                      option.isCorrect && styles.optionCircleCorrect,
                    ]}
                    onPress={() => handleSetCorrectOption(option.id)}
                  >
                    {option.isCorrect && (
                      <Ionicons name="checkmark" size={16} color={COLORS.background} />
                    )}
                  </TouchableOpacity>

                  <View style={styles.optionInputContainer}>
                    <Text style={styles.optionLetter}>{option.id}</Text>
                    <TextInput
                      style={styles.optionInput}
                      placeholder={`Option ${option.id}`}
                      placeholderTextColor={COLORS.label}
                      value={option.text}
                      onChangeText={(text) => handleOptionTextChange(option.id, text)}
                      maxLength={100}
                    />
                  </View>

                  {options.length > 2 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveOption(option.id)}
                    >
                      <Ionicons name="close" size={20} color={COLORS.label} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {options.length < 6 && (
                <TouchableOpacity style={styles.addOptionButton} onPress={handleAddOption}>
                  <Ionicons name="add" size={20} color={COLORS.primary} />
                  <Text style={styles.addOptionText}>Add Option</Text>
                </TouchableOpacity>
              )}

              <Text style={[styles.label, { marginTop: SPACING.lg }]}>
                EXPLANATION (OPTIONAL)
              </Text>
              <TextInput
                style={[styles.input, styles.textAreaSmall]}
                placeholder="Explain why this is correct..."
                placeholderTextColor={COLORS.label}
                value={explanation}
                onChangeText={setExplanation}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          )}

          {/* TRUE / FALSE */}
          {questionType === 'true_false' && (
            <View style={styles.section}>
              <Text style={styles.label}>ANSWER</Text>
              <View style={styles.trueFalseRow}>
                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    trueFalseAnswer === true && styles.trueButtonActive,
                  ]}
                  onPress={() => setTrueFalseAnswer(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={trueFalseAnswer === true ? COLORS.background : COLORS.correct}
                  />
                  <Text
                    style={[
                      styles.trueFalseText,
                      trueFalseAnswer === true && styles.trueFalseTextActive,
                    ]}
                  >
                    TRUE
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.trueFalseButton,
                    trueFalseAnswer === false && styles.falseButtonActive,
                  ]}
                  onPress={() => setTrueFalseAnswer(false)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="close-circle"
                    size={24}
                    color={trueFalseAnswer === false ? COLORS.background : COLORS.incorrect}
                  />
                  <Text
                    style={[
                      styles.trueFalseText,
                      trueFalseAnswer === false && styles.trueFalseTextActive,
                    ]}
                  >
                    FALSE
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { marginTop: SPACING.lg }]}>
                EXPLANATION (OPTIONAL)
              </Text>
              <TextInput
                style={[styles.input, styles.textAreaSmall]}
                placeholder="Explain the answer..."
                placeholderTextColor={COLORS.label}
                value={explanation}
                onChangeText={setExplanation}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          )}

          {/* ============================================================
              CODE SNIPPET TOGGLE
          ============================================================ */}
          <TouchableOpacity
            style={styles.codeToggle}
            onPress={() => setIncludeCode(!includeCode)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={includeCode ? 'checkbox' : 'square-outline'}
              size={24}
              color={includeCode ? COLORS.primary : COLORS.label}
            />
            <Text style={styles.codeToggleText}>{'<>'} Include Code Snippet</Text>
          </TouchableOpacity>

          {includeCode && (
            <View style={styles.codeSection}>
              {/* Language Selector */}
              <TouchableOpacity
                style={styles.languageSelector}
                onPress={() => setShowLanguagePicker(!showLanguagePicker)}
              >
                <Text style={styles.languageText}>{codeLanguage}</Text>
                <Ionicons
                  name={showLanguagePicker ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={COLORS.label}
                />
              </TouchableOpacity>

              {showLanguagePicker && (
                <View style={styles.languageDropdown}>
                  {CODE_LANGUAGES.map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.languageOption,
                        codeLanguage === lang && styles.languageOptionSelected,
                      ]}
                      onPress={() => {
                        setCodeLanguage(lang);
                        setShowLanguagePicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.languageOptionText,
                          codeLanguage === lang && styles.languageOptionTextActive,
                        ]}
                      >
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Code Input */}
              <TextInput
                style={styles.codeInput}
                placeholder="// Write your code here..."
                placeholderTextColor={COLORS.label}
                value={codeSnippet}
                onChangeText={setCodeSnippet}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          )}

          {/* ============================================================
              SAVE BUTTON
          ============================================================ */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              !isFormValid() && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!isFormValid() || isSaving}
            activeOpacity={0.7}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <>
                <Ionicons name="save-outline" size={20} color={COLORS.background} />
                <Text style={styles.saveButtonText}>Save Question</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  content: {
    padding: SPACING.padding,
    paddingBottom: SPACING.xxxl,
  },

  // ============================================================
  // SECTIONS
  // ============================================================

  section: {
    marginBottom: SPACING.xl,
  },
  label: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.label,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  hint: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    marginBottom: SPACING.md,
    fontStyle: 'italic',
  },

  // ============================================================
  // SUBJECT PICKER
  // ============================================================

  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    minHeight: COMPONENT_SIZES.input.medium.height,
  },
  pickerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.headline,
    flex: 1,
  },
  pickerDropdown: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  pickerOptionSelected: {
    backgroundColor: COLORS.background,
  },
  pickerOptionIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  pickerOptionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.headline,
    flex: 1,
  },

  // ============================================================
  // TEXT INPUTS
  // ============================================================

  input: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    color: COLORS.headline,
    ...TYPOGRAPHY.body,
    borderWidth: 1,
    borderColor: COLORS.divider,
    minHeight: COMPONENT_SIZES.input.medium.height,
  },
  textArea: {
    minHeight: 100,
    paddingTop: SPACING.md,
  },
  textAreaSmall: {
    minHeight: 70,
    paddingTop: SPACING.md,
  },
  charCount: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },

  // ============================================================
  // SEGMENTED CONTROL
  // ============================================================

  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  segmentActive: {
    backgroundColor: COLORS.primary,
  },
  segmentIcon: {
    fontSize: 14,
  },
  segmentText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.label,
    fontWeight: '500',
  },
  segmentTextActive: {
    color: COLORS.background,
    fontWeight: '700',
  },

  // ============================================================
  // MULTIPLE CHOICE
  // ============================================================

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  optionCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.divider,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCircleCorrect: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  optionInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    paddingHorizontal: SPACING.md,
  },
  optionLetter: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
    fontWeight: '700',
    marginRight: SPACING.sm,
  },
  optionInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    color: COLORS.headline,
    ...TYPOGRAPHY.body,
  },
  removeButton: {
    padding: SPACING.xs,
  },
  addOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    marginTop: SPACING.xs,
  },
  addOptionText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
  },

  // ============================================================
  // TRUE / FALSE
  // ============================================================

  trueFalseRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  trueFalseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.divider,
  },
  trueButtonActive: {
    backgroundColor: COLORS.correct,
    borderColor: COLORS.correct,
  },
  falseButtonActive: {
    backgroundColor: COLORS.incorrect,
    borderColor: COLORS.incorrect,
  },
  trueFalseText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.headline,
    fontWeight: '700',
  },
  trueFalseTextActive: {
    color: COLORS.background,
  },

  // ============================================================
  // CODE SNIPPET
  // ============================================================

  codeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  codeToggleText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.headline,
  },
  codeSection: {
    backgroundColor: COLORS.codeBackground,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  languageText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '600',
  },
  languageDropdown: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
    maxHeight: 200,
    overflow: 'hidden',
  },
  languageOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  languageOptionSelected: {
    backgroundColor: COLORS.background,
  },
  languageOptionText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.label,
  },
  languageOptionTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  codeInput: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    color: COLORS.primary,
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 14,
    lineHeight: 20,
    minHeight: 120,
    textAlignVertical: 'top',
  },

  // ============================================================
  // SAVE BUTTON
  // ============================================================

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    height: COMPONENT_SIZES.button.large.height,
    borderRadius: BORDER_RADIUS.button,
    marginTop: SPACING.xl,
    ...SHADOWS.primary,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '700',
  },
});
export default AddQuestionScreen;
