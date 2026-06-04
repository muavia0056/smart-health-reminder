import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../theme/colors';

interface HealthScoreRingProps {
  score: number;
  size?: number;
  showLabel?: boolean;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function getScoreColor(score: number): string {
  if (score >= 90) return '#10B981';
  if (score >= 75) return '#F59E0B';
  if (score >= 50) return '#F97316';
  return '#EF4444';
}

function getGrade(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Needs Work';
}

const HealthScoreRing: React.FC<HealthScoreRingProps> = ({
  score, size = 160, showLabel = true,
}) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const color = getScoreColor(score);
  const grade = getGrade(score);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: score, duration: 800,
      easing: Easing.out(Easing.quad), useNativeDriver: false,
    }).start();
  }, [score, progressAnim]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100], outputRange: [circumference, 0],
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ transform: [{ rotateZ: '-90deg' }] }}>
          <Circle cx={center} cy={center} r={radius} stroke={Colors.borderDefault} strokeWidth={strokeWidth} fill="none" />
          <AnimatedCircle
            cx={center} cy={center} r={radius}
            stroke={color} strokeWidth={strokeWidth} fill="none"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
          />
        </Svg>
        <View style={StyleSheet.absoluteFillObject as any}>
          <View style={styles.centerContent}>
            <Text style={[styles.scoreText, { fontSize: size / 4.5, color: Colors.textPrimary }]}>{score}</Text>
            {showLabel && <Text style={[styles.scoreLabel, { fontSize: size / 10 }]}>Score</Text>}
          </View>
        </View>
      </View>
      {showLabel && (
        <View style={[styles.gradeBadge, { backgroundColor: color + '20', borderColor: color }]}>
          <Text style={styles.gradeText}>{grade}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scoreText: { fontWeight: '700' },
  scoreLabel: { color: Colors.textSecondary, marginTop: 2 },
  gradeBadge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  gradeText: { fontSize: 11, fontWeight: '800', color: Colors.textPrimary },
});

export default HealthScoreRing;
