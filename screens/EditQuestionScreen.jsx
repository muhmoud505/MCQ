import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import useAppStore from '../utils/useAppStore';
import COLORS, { BORDER_RADIUS, COMPONENT_SIZES, SPACING, TYPOGRAPHY } from '../utils/colors';

const EditQuestionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { question } = route.params; // Passed from the previous screen

  const updateExistingQuestion = useAppStore((state) => state.updateExistingQuestion);

  // Initialize state with existing question data
  const [questionText, setQuestionText] = useState(question.question || '');
  const [answer, setAnswer] = useState(question.answer || '');
  const [difficulty, setDifficulty] = useState(question.difficulty || 'medium');
  const [explanation, setExplanation] = useState(question.explanation || '');
  
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!questionText.trim() || !answer.trim()) {
      Alert.alert('Error', 'Question and Answer cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      await updateExistingQuestion(question._id, {
        question: questionText.trim(),
        answer: answer.trim(),
        difficulty,
        explanation: explanation.trim(),
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update question.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          
          <View style={styles.section}>
            <Text style={styles.label}>QUESTION</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={questionText}
              onChangeText={setQuestionText}
              multiline
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>ANSWER</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={answer}
              onChangeText={setAnswer}
              multiline
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>EXPLANATION (OPTIONAL)</Text>
            <TextInput
              style={[styles.input, styles.textAreaSmall]}
              value={explanation}
              onChangeText={setExplanation}
              multiline
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>DIFFICULTY</Text>
            <View style={styles.segmentedControl}>
              {['easy', 'medium', 'hard'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[styles.segment, difficulty === level && styles.segmentActive]}
                  onPress={() => setDifficulty(level)}
                >
                  <Text style={[styles.segmentText, difficulty === level && styles.segmentTextActive]}>
                    {level.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color={COLORS.background} /> : (
              <>
                <Ionicons name="save-outline" size={20} color={COLORS.background} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.padding },
  section: { marginBottom: SPACING.lg },
  label: { ...TYPOGRAPHY.labelBold, color: COLORS.label, marginBottom: SPACING.sm },
  input: { backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, color: COLORS.headline, ...TYPOGRAPHY.body, borderWidth: 1, borderColor: COLORS.divider },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  textAreaSmall: { minHeight: 70, textAlignVertical: 'top' },
  segmentedControl: { flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md, padding: 4, gap: 4 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.sm },
  segmentActive: { backgroundColor: COLORS.primary },
  segmentText: { ...TYPOGRAPHY.bodySmall, color: COLORS.label },
  segmentTextActive: { color: COLORS.background, fontWeight: 'bold' },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.primary, height: 52, borderRadius: BORDER_RADIUS.button, marginTop: SPACING.xl },
  saveButtonText: { ...TYPOGRAPHY.bodyMedium, color: COLORS.background, fontWeight: 'bold' },
});

export default EditQuestionScreen;