import React, { useRef, useState } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, StatusBar, Dimensions, Animated, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PrimaryButton from '../components/PrimaryButton';
import { Colors } from '../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    image: require('../assets/images/onboarding_medicine.png'),
    title: 'Never Miss a Dose',
    body: 'Set smart reminders for every medicine with dosage info. Your phone reminds you exactly when it is time — no more forgotten doses.',
  },
  {
    id: '2',
    image: require('../assets/images/onboarding_water.png'),
    title: 'Track Every Drop and Step',
    body: 'Log your daily water glasses, walking sessions, and sleep hours. Build powerful health habits by measuring what matters every day.',
  },
  {
    id: '3',
    image: require('../assets/images/onboarding_wellness.png'),
    title: 'See Your Progress Grow',
    body: 'Get a weekly health score, see your longest streak, and read smart suggestions based on your actual activity. Your health story, beautifully visualised.',
  },
];

const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const dotWidth0 = useRef(new Animated.Value(28)).current;
  const dotWidth1 = useRef(new Animated.Value(8)).current;
  const dotWidth2 = useRef(new Animated.Value(8)).current;
  const dotWidths = [dotWidth0, dotWidth1, dotWidth2];

  const goToSlide = (index: number) => flatListRef.current?.scrollToIndex({ index, animated: true });

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) goToSlide(currentIndex + 1);
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('hasOnboarded', 'true');
    navigation.replace('Login');
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index;
      setCurrentIndex(newIndex);
      SLIDES.forEach((_, i) => {
        Animated.timing(dotWidths[i], {
          toValue: i === newIndex ? 28 : 8,
          duration: 220,
          useNativeDriver: false,
        }).start();
      });
    }
  }).current;

  const renderSlide = ({ item }: any) => (
    <View style={styles.slide}>
      <Image source={item.image} style={styles.slideImage} resizeMode="contain" />
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideBody}>{item.body}</Text>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {currentIndex < SLIDES.length - 1 && (
        <TouchableOpacity style={styles.skipBtn} onPress={handleGetStarted}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal pagingEnabled bounces={false}
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        style={{ flex: 1 }}
      />
      <View style={[styles.bottomBar, { paddingBottom: Platform.OS === 'ios' ? 48 : 24 }]}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <Animated.View
              key={i}
              style={[styles.dot, {
                width: dotWidths[i],
                backgroundColor: i === currentIndex ? Colors.primaryBlue : '#D1D5DB',
              }]}
            />
          ))}
        </View>
        {currentIndex < SLIDES.length - 1 ? (
          <PrimaryButton label="Next" onPress={handleNext} size="md" style={styles.btn} />
        ) : (
          <PrimaryButton label="Get Started" onPress={handleGetStarted} size="md" style={styles.btn} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  skipBtn: {
    position: 'absolute', top: Platform.OS === 'ios' ? 54 : 16,
    right: 24, zIndex: 10, paddingVertical: 6, paddingHorizontal: 8,
  },
  skipText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  slide: { width: SCREEN_WIDTH, flex: 1, alignItems: 'center', paddingHorizontal: 32, paddingTop: 80 },
  slideImage: { width: SCREEN_WIDTH - 80, height: 260 },
  slideTitle: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center', marginTop: 40 },
  slideBody: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginTop: 14 },
  bottomBar: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: '#FFFFFF' },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 24 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
  btn: { width: '100%' },
});

export default OnboardingScreen;
