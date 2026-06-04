import React from 'react';
import { View, Text, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { Colors } from '../theme/colors';

interface EmptyStateProps {
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  image, title, subtitle, actionLabel, onAction,
}) => (
  <View style={styles.container}>
    <Image source={image} style={styles.image} resizeMode="contain" />
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>{subtitle}</Text>
    {actionLabel && onAction ? (
      <View style={styles.btnWrapper}>
        <PrimaryButton label={actionLabel} onPress={onAction} variant="outline" size="sm" />
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, paddingVertical: 48,
  },
  image: { width: 200, height: 200, marginBottom: 24 },
  title: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  btnWrapper: { marginTop: 24, width: 180 },
});

export default EmptyState;
