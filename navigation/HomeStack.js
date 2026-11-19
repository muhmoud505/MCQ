import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import SubjectDetailScreen from '../screens/SubjectDetailScreen';
import EditSubjectScreen from '../screens/EditSubjectScreen';
import AddQuestionScreen from '../screens/AddQuestionScreen';
import QuizQuestionScreen from '../screens/QuizQuestionScreen';
import QuizSummaryScreen from '../screens/QuizSummaryScreen';
import NewSubjectScreen from '../screens/NewSubjectScreen';
import EditQuestionScreen from '../screens/EditQuestionScreen';
import COLORS, { SPACING, TYPOGRAPHY } from '../utils/colors';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { responsiveHeight, responsiveWidth } from '../utils/responsive';

const Stack = createStackNavigator();

// ============================================================
// CUSTOM HEADER
// ============================================================

const CustomHeader = ({ navigation, route, options }) => {
  const title = options?.title || route?.name || 'DevCS Revision';
  const canGoBack = navigation.canGoBack();
  const isHomeScreen = route?.name === 'HomeScreen';
  const isEditScreen = route?.name === 'EditSubject';
  const isAddQuestionScreen = route?.name === 'AddQuestion';
  const isNewSubjectScreen = route?.name === 'NewSubject';
  const isQuizScreen =
    route?.name === 'QuizQuestion' ||
    route?.name === 'QuizAnswer' ||
    route?.name === 'QuizSummary';

  // ✅ Show menu button on SubjectDetail only
  const showMenu =
    !isHomeScreen && !isEditScreen && !isAddQuestionScreen && !isNewSubjectScreen && !isQuizScreen;
  const HeaderRight = options?.headerRight;

  return (
    <View style={styles.headerContainer}>
      {/* Back Button */}
      {canGoBack ? (
        <TouchableOpacity
          style={styles.leftButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" color={COLORS.headline} size={24} />
        </TouchableOpacity>
      ) : (
        <View style={styles.leftButton} />
      )}

      {/* Title */}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>

      {/* Right Button */}
      {showMenu && HeaderRight ? (
        // ✅ Render as a component (capitalized variable)
        <HeaderRight />
      ) : (
        <View style={styles.rightButton} />
      )}
    </View>
  );
};

// ============================================================
// STACK NAVIGATOR
// ============================================================

export default function HomeStack() {
  return (
    <Stack.Navigator
      initialRouteName="HomeScreen"
      screenOptions={{
        header: (props) => <CustomHeader {...props} />,
        headerShown: true,
        headerStyle: {
          backgroundColor: COLORS.card,
        },
      }}
    >
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{ title: 'DevCS Revision' }}
      />

      <Stack.Screen
        name="SubjectDetail"
        component={SubjectDetailScreen}
        options={({ route }) => ({
          title: route.params?.subjectName || 'Subject',
          // ✅ headerRight will be set by the screen via setOptions
        })}
      />

      <Stack.Screen
        name="EditSubject"
        component={EditSubjectScreen}
        options={{ title: 'Edit Subject' }}
      />

      <Stack.Screen
        name="AddQuestion"
        component={AddQuestionScreen}
        options={{ title: 'Add Question' }}
      />
      <Stack.Screen
        name="EditQuestion"
        component={EditQuestionScreen}
        options={{ title: 'Edit Question' }}
      />

      <Stack.Screen
        name="QuizQuestion"
        component={QuizQuestionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QuizSummary"
        component={QuizSummaryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="NewSubject"
        component={NewSubjectScreen}
        options={{ title: 'New Subject' }}
      />
    </Stack.Navigator>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.padding,
    height: responsiveHeight(56),
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  leftButton: {
    width: responsiveWidth(40),
    height: responsiveHeight(40),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  rightButton: {
    width: responsiveWidth(40),
    height: responsiveHeight(40),
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.headline,
    textAlign: 'center',
    flex: 1,
  },
});