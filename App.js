import { StyleSheet, Text, View, StatusBar } from 'react-native';
import { useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from '@react-navigation/native';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { useFonts, NotoKufiArabic_400Regular, NotoKufiArabic_500Medium, NotoKufiArabic_600SemiBold, NotoKufiArabic_700Bold } from '@expo-google-fonts/noto-kufi-arabic';
import { Nunito_700Bold } from '@expo-google-fonts/nunito';
import AppNavigator from './navigation/AppNavigator';
import { COLORS } from './utils/colors'; // ✅ Import colors

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        Inter_400Regular,
        Inter_500Medium,      
        Inter_600SemiBold,
        Inter_700Bold,
        JetBrainsMono_400Regular,
        JetBrainsMono_500Medium,
        JetBrainsMono_700Bold,
        NotoKufiArabic_400Regular,
        NotoKufiArabic_500Medium,
        NotoKufiArabic_600SemiBold,
        NotoKufiArabic_700Bold,
        Nunito_700Bold,
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>  {/* ✅ Wrapper View with background */}
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <NavigationContainer>
          <AppNavigator />  
        </NavigationContainer>
      </SafeAreaProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,  // ✅ Added background color
  },
});
