import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard'; 

import useAppStore from '../utils/useAppStore';
import COLORS, { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../utils/colors';

const SettingsScreen = () => {
  const subjects = useAppStore((state) => state.subjects);
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);

  // ============================================================
  // EXPORT DATA LOGIC
  // ============================================================
  const handleExportData = async () => {
    try {
      // 1. Make sure we have the latest subjects
      await fetchSubjects();
      
      // 2. Format the data
      const exportData = {
        appName: 'DevCS Revision',
        exportDate: new Date().toISOString(),
        subjects: subjects, // Note: This only exports subjects. If you want questions, we'd need to fetch them all.
      };
      

      const jsonString = JSON.stringify(exportData, null, 2);
      // 3. Copy to clipboard and share
      await Clipboard.setStringAsync(jsonString); 
      console.log('helooooo0');

      
      Alert.alert(
        'Export Successful',
        'Your data has been copied to the clipboard as JSON.',
        [
          { text: 'OK' },
          { 
            text: 'Share', 
            onPress: () => Share.share({ message: jsonString }) 
          }
        ]
      );
    } catch (error) {
      Alert.alert('Export Failed', 'Could not export data.');
    }
  };

  // ============================================================
  // RENDER HELPERS
  // ============================================================
  const renderSectionTitle = (title) => (
    <Text style={styles.sectionTitle}>{title}</Text>
  );

  const renderItem = (icon, label, subtitle, onPress, color = COLORS.headline) => (
    <TouchableOpacity style={styles.itemContainer} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.itemIconContainer}>
        <Ionicons name={icon} size={22} color={COLORS.primary} />
      </View>
      <View style={styles.itemTextContainer}>
        <Text style={[styles.itemLabel, { color }]}>{label}</Text>
        {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.label} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* ACCOUNT */}
        {renderSectionTitle('Account')}
        <View style={styles.card}>
          {renderItem('person-outline', 'Profile Information', 'Update your name and email', () => Alert.alert('Coming Soon'))}
          <View style={styles.divider} />
          {renderItem('lock-closed-outline', 'Password & Security', 'Manage credentials', () => Alert.alert('Coming Soon'))}
        </View>

        {/* PREFERENCES */}
        {renderSectionTitle('Preferences')}
        <View style={styles.card}>
          {renderItem('notifications-outline', 'Push Notifications', 'Receive alerts on device', () => Alert.alert('Coming Soon'))}
          <View style={styles.divider} />
          {renderItem('moon-outline', 'Dark Mode', 'Always On (System Default)', null)}
        </View>

        {/* DATA MANAGEMENT */}
        {renderSectionTitle('Data Management')}
        <View style={styles.card}>
          {renderItem('cloud-download-outline', 'Export Data', 'Copy your configuration as JSON', handleExportData)}
          <View style={styles.divider} />
          {renderItem('cloud-upload-outline', 'Import Data', 'Restore from backup', () => Alert.alert('Coming Soon'))}
        </View>

        {/* ABOUT */}
        {renderSectionTitle('About')}
        <View style={styles.card}>
          {renderItem('information-circle-outline', 'Version', 'v2.4.1-beta', null)}
          <View style={styles.divider} />
          {renderItem('shield-checkmark-outline', 'Privacy Policy', 'Read our terms', () => Alert.alert('Coming Soon'))}
        </View>

        {/* FOOTER */}
        <Text style={styles.footerText}>Made with ❤️ for CS Students</Text>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.padding, paddingBottom: SPACING.xxxl },
  
  sectionTitle: {
    ...TYPOGRAPHY.labelBold,
    color: COLORS.label,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  itemIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  itemTextContainer: { flex: 1 },
  itemLabel: { ...TYPOGRAPHY.bodyMedium, fontWeight: '600' },
  itemSubtitle: { ...TYPOGRAPHY.labelSmall, color: COLORS.label, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.divider, marginLeft: 64 }, // Aligns with text
  
  footerText: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.label,
    textAlign: 'center',
    marginTop: SPACING.xxl,
  },
});

export default SettingsScreen;