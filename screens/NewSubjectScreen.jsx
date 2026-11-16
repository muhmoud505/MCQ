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
import { useNavigation } from '@react-navigation/native';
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
// AVAILABLE ICONS
// ============================================================

const ICONS = [
  { id: '🌲', label: 'Tree' },
  { id: '🌐', label: 'Globe' },
  { id: '🐧', label: 'Penguin' },
  { id: '📊', label: 'Chart' },
  { id: '🗄️', label: 'Database' },
  { id: '💻', label: 'Laptop' },
  { id: '📚', label: 'Books' },
  { id: '🔐', label: 'Lock' },
  { id: '⚙️', label: 'Gear' },
  { id: '🧮', label: 'Abacus' },
  { id: '🔬', label: 'Microscope' },
  { id: '🧠', label: 'Brain' },
  { id: '⚡', label: 'Bolt' },
  { id: '🔗', label: 'Link' },
  { id: '💡', label: 'Bulb' },
  { id: '📡', label: 'Antenna' },
  { id: '🖥️', label: 'Desktop' },
  { id: '📱', label: 'Mobile' },
  { id: '🔧', label: 'Wrench' },
  { id: '🎯', label: 'Target' },
  { id: '📐', label: 'Ruler' },
  { id: '🧪', label: 'Flask' },
  { id: '🛰️', label: 'Satellite' },
  { id: '🔒', label: 'Lock' },
];

// ============================================================
// NEW SUBJECT SCREEN
// ============================================================

const NewSubjectScreen = () => {
  const navigation = useNavigation();

  // ============================================================
  // STATE FROM STORE
  // ============================================================

  const createNewSubject = useAppStore((state) => state.createNewSubject);
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);

  // ============================================================
  // LOCAL STATE
  // ============================================================

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('📚');
  const [isSaving, setIsSaving] = useState(false);

  // ============================================================
  // VALIDATION
  // ============================================================

  const isFormValid = () => {
    return name.trim().length > 0;
  };

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a subject name');
      return;
    }

    try {
      setIsSaving(true);

      const subjectData = {
        name: name.trim(),
        description: description.trim() || 'Topics ready to review',
        icon: selectedIcon,
      };

      await createNewSubject(subjectData);
      await fetchSubjects();

      // Navigate back
      navigation.goBack();
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to create subject');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    const hasData = name.trim() || description.trim();

    if (hasData) {
      Alert.alert(
        'Discard Subject?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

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
              LIVE PREVIEW
          ============================================================ */}
          <View style={styles.previewContainer}>
            <Text style={styles.previewLabel}>PREVIEW</Text>
            <View style={styles.previewCard}>
              <Text style={styles.previewIcon}>{selectedIcon}</Text>
              <Text style={styles.previewName} numberOfLines={2}>
                {name || 'Subject Name'}
              </Text>
              <Text style={styles.previewDescription} numberOfLines={2}>
                {description || 'Subject Description'}
              </Text>
              <View style={styles.previewProgressBar}>
                <View style={[styles.previewProgressFill, { width: '0%' }]} />
              </View>
              <Text style={styles.previewMastery}>0% Mastery</Text>
            </View>
          </View>

          {/* ============================================================
              SUBJECT NAME INPUT
          ============================================================ */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>SUBJECT NAME</Text>
              <Text style={styles.required}>*</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. Data Structures"
              placeholderTextColor={COLORS.label}
              value={name}
              onChangeText={setName}
              maxLength={50}
              editable={!isSaving}
              autoFocus
            />
            <Text style={styles.charCount}>{name.length}/50</Text>
          </View>

          {/* ============================================================
              DESCRIPTION INPUT
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>DESCRIPTION (OPTIONAL)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Trees, Graphs, Hash Maps"
              placeholderTextColor={COLORS.label}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
              maxLength={100}
              editable={!isSaving}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{description.length}/100</Text>
          </View>

          {/* ============================================================
              ICON SELECTOR
          ============================================================ */}
          <View style={styles.section}>
            <Text style={styles.label}>SELECT ICON</Text>
            <View style={styles.iconGrid}>
              {ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon.id + icon.label}
                  style={[
                    styles.iconOption,
                    selectedIcon === icon.id && styles.iconOptionSelected,
                  ]}
                  onPress={() => setSelectedIcon(icon.id)}
                  disabled={isSaving}
                  activeOpacity={0.7}
                >
                  <Text style={styles.iconEmoji}>{icon.id}</Text>
                  {selectedIcon === icon.id && (
                    <View style={styles.iconCheck}>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={COLORS.primary}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ============================================================
              ACTION BUTTONS
          ============================================================ */}
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              disabled={isSaving}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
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
                  <Ionicons name="checkmark" size={20} color={COLORS.background} />
                  <Text style={styles.saveButtonText}>Create Subject</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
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
  // PREVIEW
  // ============================================================

  previewContainer: {
    marginBottom: SPACING.xl,
  },
  previewLabel: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.label,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  previewCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...SHADOWS.sm,
  },
  previewIcon: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  previewName: {
    ...TYPOGRAPHY.h4,
    color: COLORS.headline,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  previewDescription: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.label,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  previewProgressBar: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
  },
  previewProgressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
  },
  previewMastery: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginTop: SPACING.xs,
    fontWeight: '600',
  },

  // ============================================================
  // SECTIONS
  // ============================================================

  section: {
    marginBottom: SPACING.xl,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  label: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.label,
    letterSpacing: 1,
  },
  required: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.incorrect,
    marginLeft: SPACING.xs,
  },

  // ============================================================
  // INPUTS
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
    minHeight: 70,
    paddingTop: SPACING.md,
  },
  charCount: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  iconOption: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.divider,
    position: 'relative',
  },
  iconOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  iconEmoji: {
    fontSize: 26,
  },
  iconCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
  },

  actionContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  button: {
    flex: 1,
    height: COMPONENT_SIZES.button.large.height,
    borderRadius: BORDER_RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  cancelButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.headline,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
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

export default NewSubjectScreen;