import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../theme/colors';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  variant?: Variant;
  size?: Size;
  style?: object;
}

const VARIANT_STYLES = {
  primary: { bg: Colors.primaryBlue, text: Colors.textInverse, border: null },
  outline: { bg: 'transparent', text: Colors.primaryBlue, border: Colors.primaryBlue },
  ghost:   { bg: '#F0F9FF', text: Colors.primaryBlue, border: null },
  danger:  { bg: Colors.accentRed, text: Colors.textInverse, border: null },
};

const SIZE_STYLES = {
  sm: { height: 40, fontSize: 14, borderRadius: 10, iconSize: 15 },
  md: { height: 52, fontSize: 16, borderRadius: 12, iconSize: 18 },
  lg: { height: 58, fontSize: 17, borderRadius: 14, iconSize: 20 },
};

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  onPress,
  loading = false,
  disabled = false,
  icon,
  variant = 'primary',
  size = 'md',
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const vs = VARIANT_STYLES[variant];
  const ss = SIZE_STYLES[size];

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, speed: 20, bounciness: 4 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 4 }).start();
  };

  const activityColor = variant === 'outline' ? Colors.primaryBlue : Colors.textInverse;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: disabled ? 0.45 : 1, ...(style as any) }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1}
        style={[
          styles.btn,
          {
            height: ss.height,
            borderRadius: ss.borderRadius,
            backgroundColor: vs.bg,
            borderWidth: vs.border ? 1.5 : 0,
            borderColor: vs.border ?? 'transparent',
          },
        ]}>
        {loading ? (
          <ActivityIndicator color={activityColor} size="small" />
        ) : (
          <View style={styles.inner}>
            {icon && (
              <Icon name={icon} size={ss.iconSize} color={vs.text} style={styles.icon} />
            )}
            <Text style={[styles.label, { fontSize: ss.fontSize, color: vs.text }]}>
              {label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: '600' },
  icon: { marginRight: 8 },
});

export default PrimaryButton;
