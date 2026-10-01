import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import useAppStore, { useCurrentSubject } from '../utils/useAppStore';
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
];

// ============================================================
// EDIT SUBJECT SCREEN
// ============================================================

const EditSubjectScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { subjectId } = route.params;
console.log(subjectId)
  // ============================================================
  // STATE FROM STORE
  // ============================================================

  const currentSubject = useCurrentSubject();
  const updateExistingSubject = useAppStore((state) => state.updateExistingSubject);
  const isLoading = useAppStore((state) => state.isLoading);

  // ============================================================
  // LOCAL STATE
  // ============================================================

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('📚');
  const [isSaving, setIsSaving] = useState(false);

  // ============================================================
  // LOAD SUBJECT DATA
  // ============================================================

  useEffect(() => {
    if (currentSubject) {
      setName(currentSubject.name || '');
      setDescription(currentSubject.description || '');
      setSelectedIcon(currentSubject.icon || '📚');
    }
  }, [currentSubject]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleSave = async () => {
    // Validate
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a subject name');
      return;
    }

    try {
      setIsSaving(true);

      // Update subject
      await updateExistingSubject(subjectId, {
        name: name.trim(),
        description: description.trim(),
        icon: selectedIcon,
      });

      // Navigate back
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update subject');
      console.error('Update error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Check if there are unsaved changes
    const hasChanges =
      name !== currentSubject?.name ||
      description !== currentSubject?.description ||
      selectedIcon !== currentSubject?.icon;

    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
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
  // RENDER
  // ============================================================

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Preview */}
        <View style={styles.previewContainer}>
          <Text style={styles.previewIcon}>{selectedIcon}</Text>
          <Text style={styles.previewName}>{name || 'Subject Name'}</Text>
          <Text style={styles.previewDescription}>
            {description || 'Subject Description'}
          </Text>
        </View>

        {/* Subject Name Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>SUBJECT NAME</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Data Structures"
            placeholderTextColor={COLORS.label}
            value={name}
            onChangeText={setName}
            maxLength={50}
            editable={!isSaving}
          />
          <Text style={styles.charCount}>{name.length}/50</Text>
        </View>

        {/* Description Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>DESCRIPTION</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g. Trees, Graphs, Hash Maps"
            placeholderTextColor={COLORS.label}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            maxLength={100}
            editable={!isSaving}
          />
          <Text style={styles.charCount}>{description.length}/100</Text>
        </View>

        {/* Icon Selector */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>SELECT ICON</Text>
          <View style={styles.iconGrid}>
            {ICONS.map((icon) => (
              <TouchableOpacity
                key={icon.id}
                style={[
                  styles.iconOption,
                  selectedIcon === icon.id && styles.iconOptionSelected,
                ]}
                onPress={() => setSelectedIcon(icon.id)}
                disabled={isSaving}
              >
                <Text style={styles.iconEmoji}>{icon.id}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleCancel}
            disabled={isSaving}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={isSaving || !name.trim()}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color={COLORS.background} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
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
  content: {
    padding: SPACING.padding,
    paddingBottom: SPACING.xxl,
  },

  // ============================================================
  // PREVIEW
  // ============================================================

  previewContainer: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.sm,
  },
  previewIcon: {
    fontSize: 56,
    marginBottom: SPACING.md,
  },
  previewName: {
    ...TYPOGRAPHY.h3,
    color: COLORS.headline,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  previewDescription: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.label,
    textAlign: 'center',
  },

  // ============================================================
  // INPUT SECTIONS
  // ============================================================

  inputSection: {
    marginBottom: SPACING.xl,
  },
  inputLabel: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.label,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    color: COLORS.headline,
    ...TYPOGRAPHY.body,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },

  // ============================================================
  // ICON SELECTOR
  // ============================================================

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
  },
  iconOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  iconEmoji: {
    fontSize: 28,
  },

  // ============================================================
  // ACTION BUTTONS
  // ============================================================

  actionContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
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
  saveButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '600',
  },
});

export default EditSubjectScreen;