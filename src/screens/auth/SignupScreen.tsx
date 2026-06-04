import React, { useState } from 'react';
import {
  View, Text, Image, ScrollView, KeyboardAvoidingView,
  TouchableOpacity, Platform, StatusBar, StyleSheet, Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { Gender, registerUser } from '../../services/authService';
import {
  calculatePasswordStrength,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '../../utils/validators';

const STRENGTH_CONFIG = [
  { color: '#EF4444', label: 'Weak' },
  { color: '#F97316', label: 'Fair' },
  { color: '#F59E0B', label: 'Good' },
  { color: '#10B981', label: 'Strong' },
];

const SignupScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pwStrength = calculatePasswordStrength(password);
  const strengthConfig = STRENGTH_CONFIG[pwStrength - 1];

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmError = validateConfirmPassword(password, confirmPassword);
    if (nameError) e.name = nameError;
    if (emailError) e.email = emailError;
    if (passwordError) e.password = passwordError;
    if (confirmError) e.confirmPassword = confirmError;
    if (!agreed) e.terms = 'You must agree to the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerUser({ name, email, password, age, gender });
      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Sign Up Failed', error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const clearError = (key: string) =>
    setErrors(prev => { const next = { ...prev }; delete next[key]; return next; });

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryBlue} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Image source={require('../../assets/images/splash_logo.png')} style={styles.logo} />
          <Text style={styles.headerTitle}>Create Account</Text>
          <Text style={styles.headerSub}>Start your health journey today</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.formTitle}>Sign Up</Text>
          <InputField label="Full Name" placeholder="John Doe" value={name}
            onChangeText={t => { setName(t); clearError('name'); }}
            leftIcon="person-outline" error={errors.name} style={styles.field}
          />
          <InputField label="Email Address" placeholder="you@example.com" value={email}
            onChangeText={t => { setEmail(t); clearError('email'); }}
            leftIcon="mail-outline" keyboardType="email-address" error={errors.email} style={styles.field}
          />
          <InputField label="Password" placeholder="Create a strong password" value={password}
            onChangeText={t => { setPassword(t); clearError('password'); }}
            leftIcon="lock-closed-outline"
            rightIcon={showPw ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPw(s => !s)}
            secureTextEntry={!showPw} error={errors.password} style={styles.field}
          />
          {password.length > 0 && (
            <View style={styles.strengthWrapper}>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map(i => (
                  <View key={i} style={[styles.strengthBar, { backgroundColor: i <= pwStrength ? strengthConfig?.color : Colors.borderDefault }]} />
                ))}
              </View>
              {strengthConfig && <Text style={[styles.strengthLabel, { color: strengthConfig.color }]}>{strengthConfig.label}</Text>}
            </View>
          )}
          <InputField label="Confirm Password" placeholder="Repeat your password" value={confirmPassword}
            onChangeText={t => { setConfirmPassword(t); clearError('confirmPassword'); }}
            leftIcon="shield-checkmark-outline"
            rightIcon={showConfirmPw ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowConfirmPw(s => !s)}
            secureTextEntry={!showConfirmPw} error={errors.confirmPassword} style={styles.field}
          />
          <InputField label="Age (Optional)" placeholder="e.g. 25" value={age}
            onChangeText={setAge} leftIcon="calendar-outline" keyboardType="numeric" style={styles.field}
          />
          <Text style={styles.genderLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {(['Male', 'Female', 'Other'] as Gender[]).map(g => (
              <TouchableOpacity key={g}
                style={[styles.genderBtn, gender === g && styles.genderBtnActive]}
                onPress={() => setGender(g)}>
                <Text style={[styles.genderBtnText, gender === g && styles.genderBtnTextActive]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.termsRow} onPress={() => setAgreed(a => !a)} activeOpacity={0.8}>
            <Icon name={agreed ? 'checkbox' : 'square-outline'} size={22} color={Colors.primaryBlue} />
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>
          </TouchableOpacity>
          {errors.terms ? <Text style={styles.termsError}>{errors.terms}</Text> : null}
          <PrimaryButton label="Create Account" onPress={handleCreate} loading={loading} style={styles.createBtn} />
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { flexGrow: 1, paddingBottom: 40 },
  header: {
    height: 280, backgroundColor: Colors.primaryBlue,
    borderBottomLeftRadius: 40, borderBottomRightRadius: 40,
    alignItems: 'center', justifyContent: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  logo: { width: 72, height: 72, borderRadius: 18, borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  headerTitle: { fontSize: 26, fontWeight: '700', color: '#FFF', marginTop: 16 },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  card: { marginTop: -32, marginHorizontal: 20, backgroundColor: Colors.cardSurface, borderRadius: 24, padding: 24, ...Shadow, marginBottom: 20 },
  formTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 24 },
  field: { marginBottom: 16 },
  strengthWrapper: { flexDirection: 'row', alignItems: 'center', marginTop: -8, marginBottom: 16 },
  strengthBars: { flex: 1, flexDirection: 'row', gap: 4, marginRight: 10 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 12, fontWeight: '600' },
  genderLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  genderBtn: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surfaceTertiary },
  genderBtnActive: { backgroundColor: Colors.primaryBlue },
  genderBtnText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  genderBtnTextActive: { color: '#FFFFFF' },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  termsText: { flex: 1, fontSize: 13, color: Colors.textSecondary, marginLeft: 10, lineHeight: 20 },
  termsLink: { color: Colors.primaryBlue },
  termsError: { fontSize: 12, color: Colors.borderError, marginBottom: 8 },
  createBtn: { width: '100%', marginTop: 20 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText: { fontSize: 14, color: Colors.textSecondary },
  loginLink: { fontSize: 14, fontWeight: '600', color: Colors.primaryBlue },
});

export default SignupScreen;
