import React, { useEffect, useRef } from 'react';
import {
  View, Text, ImageBackground,
  Animated, StyleSheet, StatusBar, Easing,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../theme/colors';
import { getCurrentUser } from '../services/authService';

const SplashScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const dot1Y = useRef(new Animated.Value(0)).current;
  const dot2Y = useRef(new Animated.Value(0)).current;
  const dot3Y = useRef(new Animated.Value(0)).current;

  const bounceDot = (anim: Animated.Value, delay: number) =>
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: -12, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }).start();

    setTimeout(() => {
      Animated.timing(taglineOpacity, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }, 600);

    bounceDot(dot1Y, 0).start();
    bounceDot(dot2Y, 150).start();
    bounceDot(dot3Y, 300).start();

    const timer = setTimeout(async () => {
      const onboarded = await AsyncStorage.getItem('hasOnboarded');
      if (onboarded !== 'true') {
        navigation.replace('Onboarding');
        return;
      }

      const user = await getCurrentUser();
      navigation.replace(user ? 'Main' : 'Login');
    }, 2500);

    return () => clearTimeout(timer);
  }, [dot1Y, dot2Y, dot3Y, navigation, scaleAnim, taglineOpacity]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <ImageBackground
        source={require('../assets/images/splash_background.png')}
        style={styles.bg}
        resizeMode="cover"
      />
      <Animated.Image
        source={require('../assets/images/splash_logo.png')}
        style={[styles.logo, { transform: [{ scale: scaleAnim }] }]}
      />
      <View style={styles.nameRow}>
        <Text style={styles.nameBlack}>Smart </Text>
        <Text style={styles.nameBlue}>Health</Text>
      </View>
      <Text style={styles.nameGreen}>Reminder</Text>
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Your Daily Health Companion
      </Animated.Text>
      <View style={styles.dotsRow}>
        <Animated.View style={[styles.dot, { transform: [{ translateY: dot1Y }] }]} />
        <Animated.View style={[styles.dot, { transform: [{ translateY: dot2Y }] }]} />
        <Animated.View style={[styles.dot, { transform: [{ translateY: dot3Y }] }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground, alignItems: 'center', justifyContent: 'center' },
  bg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  logo: { width: 120, height: 120, borderRadius: 30, marginBottom: 20 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  nameBlack: { fontSize: 34, fontWeight: '800', color: Colors.textPrimary },
  nameBlue: { fontSize: 34, fontWeight: '800', color: Colors.primaryBlue },
  nameGreen: { fontSize: 34, fontWeight: '800', color: Colors.primaryGreen },
  tagline: { fontSize: 15, color: Colors.textSecondary, marginTop: 10, letterSpacing: 0.3 },
  dotsRow: { flexDirection: 'row', position: 'absolute', bottom: 60, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primaryBlue, marginHorizontal: 4 },
});

export default SplashScreen;
