import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
  UIManager,
  LayoutAnimation,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import SubjectCard from '../components/SubjectCard';
import useAppStore, { useSubjects, useLoading } from '../utils/useAppStore';
import COLORS, {
  
  BORDER_RADIUS,
  COMPONENT_SIZES,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../utils/colors';
import { QUESTIONDONE, SHOALLA } from '../assets/icons';

// ============================================================
// ENABLE LAYOUT ANIMATION FOR ANDROID
// ============================================================

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const HomeScreen = () => {
  const [showAll, setShowAll] = useState(false);
  const Subjects = useSubjects();
  const isLoading = useLoading();
  const navigation = useNavigation();
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);
   const stats = useAppStore((state) => state.stats);
  const fetchStats = useAppStore((state) => state.fetchStats);
  const fetchDailyQuizQuestions = useAppStore((state) => state.fetchDailyQuizQuestions);

  // ============================================================
  // FETCH SUBJECTS ON MOUNT
  // ============================================================

  useEffect(() => {
    const loadData = async () => {
      try {
  
        
        await fetchSubjects();
        await fetchStats(); // 
       
      } catch (error) {
        console.error('❌ Failed to load subjects:', error);
      }
    };
    loadData();
  }, []);

  // ============================================================
  // HANDLERS
  // ============================================================
  const handleSubjectPress = useCallback((subject) => {
    navigation.navigate('SubjectDetail', {
      subjectId: subject._id || subject.id,
      subjectName: subject.name,
    });
  }, [navigation]);
 const renderItem=useCallback(({item})=>{
  return <SubjectCard subject={item} onPress={() => handleSubjectPress(item)} />
 },[handleSubjectPress])
  const handleViewAllToggle = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        300,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.opacity
      )
    );
    setShowAll(!showAll);
  };

 const handleStartDailyQuiz = async () => {
    if (stats.totalQuestions === 0) {
      Alert.alert('No Questions', 'Add some questions first to start a quiz.');
      return;
    }
    
    try {
      await fetchDailyQuizQuestions(20);
      navigation.navigate('QuizQuestion', { 
        subjectName: 'Daily Quiz',
        isDailyQuiz: true // Pass this flag so the summary knows where to go back
      });
    } catch (error) {
      Alert.alert('Error', 'Could not start daily quiz');
    }
  };
  const handleRefresh = useCallback(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const subjects = showAll ? Subjects : Subjects.slice(0, 4);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <SHOALLA />
            <Text style={styles.statNumber}>{stats?.streak || 0} Days</Text> {/* ✅ Dynamic */}
            <Text style={styles.statLabel}>Study Streak</Text>
          </View>
          <View style={styles.statCard}>
            <QUESTIONDONE />
            <Text style={styles.statNumber}>{stats?.totalQuestions || 0}</Text> {/* ✅ Dynamic */}
            <Text style={styles.statLabel}>Question Mastered</Text>
          </View>
        </View>

        {/* Start Daily Quiz Button */}
        <TouchableOpacity 
        onPress={handleStartDailyQuiz}
        activeOpacity={0.5} 
        style={styles.quizButton}>
          <Text style={styles.quizButtonText}>Start Daily Quiz</Text>
        </TouchableOpacity>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Core Subjects</Text>
          <TouchableOpacity onPress={handleViewAllToggle}>
            <Text style={styles.viewAllText}>
              {showAll ? 'Show Less ↑' : 'View All →'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* FlatList */}
        <View style={styles.listWrapper}>
          <FlatList
            data={subjects}
            keyExtractor={(item) => item.id || item._id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={renderItem}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={handleRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            }
            overScrollMode="never"
            initialNumToRender={10}
            windowSize={10}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
        <TouchableOpacity
  style={styles.fab}
  onPress={() => navigation.navigate('NewSubject')}
  activeOpacity={0.8}
>
  <Ionicons name="add" size={28} color={COLORS.background} />
</TouchableOpacity>
      </View>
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
  fab: {
  position: 'absolute',
  bottom: SPACING.xl,
  right: SPACING.xl,
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: COLORS.primary,
  justifyContent: 'center',
  alignItems: 'center',
  ...SHADOWS.primary,
},
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.padding,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  statNumber: {
    ...TYPOGRAPHY.statNumber,
    color: COLORS.headline,
  },
  statLabel: {
    ...TYPOGRAPHY.statLabel,
    color: COLORS.label,
  },

  quizButton: {
    backgroundColor: COLORS.primary,
    height: COMPONENT_SIZES.button.large.height,
    borderRadius: BORDER_RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: SPACING.padding,
    marginBottom: SPACING.md,
    ...SHADOWS.primary,
  },
  quizButtonText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.background,
    fontWeight: '600',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.padding,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.headline,
  },
  viewAllText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
  },

  listWrapper: {
    flex: 1,
    paddingHorizontal: SPACING.padding,
  },
  row: {
    justifyContent: 'space-between',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  listContent: {
    paddingBottom: SPACING.xxxl + 80,
    flexGrow: 1,
  },
});

export default HomeScreen;