import React, { useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar,
} from 'react-native';
import AppHeader from '../../components/AppHeader';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';

const getBMICategory = (bmi: number): { label: string; color: string; description: string } => {
  if (bmi < 18.5) return { label: 'Underweight', color: '#0EA5E9', description: 'You may need to increase your calorie intake.' };
  if (bmi < 25) return { label: 'Normal Weight', color: '#10B981', description: 'Your BMI is in the healthy range. Keep it up!' };
  if (bmi < 30) return { label: 'Overweight', color: '#F97316', description: 'Consider a balanced diet and regular exercise.' };
  return { label: 'Obese', color: '#EF4444', description: 'Please consult a healthcare professional.' };
};

const BMICalculatorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [result, setResult] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!weight.trim() || isNaN(Number(weight)) || Number(weight) <= 0) e.weight = 'Enter a valid weight';
    if (!height.trim() || isNaN(Number(height)) || Number(height) <= 0) e.height = 'Enter a valid height';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const calculate = () => {
    if (!validate()) return;
    let bmi: number;
    if (unit === 'metric') {
      const heightM = Number(height) / 100;
      bmi = Number(weight) / (heightM * heightM);
    } else {
      bmi = (703 * Number(weight)) / (Number(height) * Number(height));
    }
    setResult(Math.round(bmi * 10) / 10);
  };

  const category = result !== null ? getBMICategory(result) : null;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="BMI Calculator" subtitle="Know your body mass index" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Unit Toggle */}
        <View style={styles.unitRow}>
          <TouchableOpacity style={[styles.unitBtn, unit === 'metric' && styles.unitBtnActive]} onPress={() => { setUnit('metric'); setResult(null); }}>
            <Text style={[styles.unitBtnText, unit === 'metric' && styles.unitBtnTextActive]}>Metric (kg/cm)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.unitBtn, unit === 'imperial' && styles.unitBtnActive]} onPress={() => { setUnit('imperial'); setResult(null); }}>
            <Text style={[styles.unitBtnText, unit === 'imperial' && styles.unitBtnTextActive]}>Imperial (lb/in)</Text>
          </TouchableOpacity>
        </View>

        {/* Input Card */}
        <View style={styles.inputCard}>
          <InputField
            label={unit === 'metric' ? 'Weight (kg)' : 'Weight (lbs)'}
            placeholder={unit === 'metric' ? 'e.g. 70' : 'e.g. 154'}
            value={weight} onChangeText={t => { setWeight(t); setErrors(e => ({ ...e, weight: undefined as any })); }}
            keyboardType="numeric" leftIcon="barbell-outline" error={errors.weight} style={styles.field}
          />
          <InputField
            label={unit === 'metric' ? 'Height (cm)' : 'Height (inches)'}
            placeholder={unit === 'metric' ? 'e.g. 175' : 'e.g. 69'}
            value={height} onChangeText={t => { setHeight(t); setErrors(e => ({ ...e, height: undefined as any })); }}
            keyboardType="numeric" leftIcon="resize-outline" error={errors.height} style={styles.field}
          />
          <PrimaryButton label="Calculate BMI" onPress={calculate} icon="calculator-outline" />
        </View>

        {/* Result */}
        {result !== null && category && (
          <View style={[styles.resultCard, { borderColor: category.color + '50' }]}>
            <Text style={styles.resultTitle}>Your BMI Result</Text>
            <Text style={[styles.bmiNumber, { color: category.color }]}>{result}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: category.color + '20' }]}>
              <Text style={[styles.categoryText, { color: category.color }]}>{category.label}</Text>
            </View>
            <Text style={styles.categoryDesc}>{category.description}</Text>

            {/* BMI Scale */}
            <View style={styles.scaleWrapper}>
              <View style={styles.scaleBar}>
                <View style={[styles.scaleSegment, { backgroundColor: '#0EA5E9' }]} />
                <View style={[styles.scaleSegment, { backgroundColor: '#10B981' }]} />
                <View style={[styles.scaleSegment, { backgroundColor: '#F97316' }]} />
                <View style={[styles.scaleSegment, { backgroundColor: '#EF4444' }]} />
              </View>
              <View style={styles.scaleLabels}>
                {['Under', 'Normal', 'Over', 'Obese'].map(l => (
                  <Text key={l} style={styles.scaleLabel}>{l}</Text>
                ))}
              </View>
            </View>

            <View style={styles.rangeCard}>
              {[
                { range: '< 18.5', label: 'Underweight', color: '#0EA5E9' },
                { range: '18.5 – 24.9', label: 'Normal', color: '#10B981' },
                { range: '25.0 – 29.9', label: 'Overweight', color: '#F97316' },
                { range: '≥ 30.0', label: 'Obese', color: '#EF4444' },
              ].map(r => (
                <View key={r.label} style={styles.rangeRow}>
                  <View style={[styles.rangeDot, { backgroundColor: r.color }]} />
                  <Text style={styles.rangeLabel}>{r.label}</Text>
                  <Text style={styles.rangeValue}>{r.range}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  unitRow: { flexDirection: 'row', backgroundColor: Colors.surfaceTertiary, borderRadius: 12, padding: 4, marginTop: 16, gap: 4 },
  unitBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  unitBtnActive: { backgroundColor: Colors.primaryBlue },
  unitBtnText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  unitBtnTextActive: { color: '#FFFFFF' },
  inputCard: { backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, ...Shadow, marginTop: 16 },
  field: { marginBottom: 16 },
  resultCard: { backgroundColor: Colors.cardSurface, borderRadius: 20, padding: 24, ...Shadow, marginTop: 20, alignItems: 'center', borderWidth: 1.5 },
  resultTitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 8 },
  bmiNumber: { fontSize: 64, fontWeight: '800' },
  categoryBadge: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginTop: 8 },
  categoryText: { fontSize: 16, fontWeight: '700' },
  categoryDesc: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 12, lineHeight: 22 },
  scaleWrapper: { width: '100%', marginTop: 20 },
  scaleBar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' },
  scaleSegment: { flex: 1 },
  scaleLabels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 4 },
  scaleLabel: { fontSize: 10, color: Colors.textSecondary },
  rangeCard: { width: '100%', marginTop: 16, backgroundColor: Colors.surfaceSecondary, borderRadius: 12, padding: 12 },
  rangeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.borderDefault },
  rangeDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  rangeLabel: { flex: 1, fontSize: 13, fontWeight: '500', color: Colors.textPrimary },
  rangeValue: { fontSize: 13, color: Colors.textSecondary },
});

export default BMICalculatorScreen;
