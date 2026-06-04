import React, { useState } from 'react';
import {
  View, Text, Image, ScrollView, KeyboardAvoidingView,
  TouchableOpacity, Platform, StatusBar, StyleSheet, Alert,
} from 'react-native';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { loginUser, loginWithGoogle } from '../../services/authService';
import { validateEmail } from '../../utils/validators';

const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle();
      if (user) {
        navigation.replace('Main');
      }
    } catch (error) {
      Alert.alert('Google Sign-In Failed', error instanceof Error ? error.message : 'Unable to sign in with Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await loginUser(email, password);
      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Sign In Failed', error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryBlue} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Image source={require('../../assets/images/splash_logo.png')} style={styles.logo} />
          <Text style={styles.welcomeTitle}>Welcome Back</Text>
          <Text style={styles.welcomeSub}>Sign in to continue your health journey</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.formTitle}>Sign In</Text>
          <InputField
            label="Email Address" placeholder="you@example.com" value={email}
            onChangeText={t => { setEmail(t); setErrors(e => ({ ...e, email: undefined })); }}
            leftIcon="mail-outline" keyboardType="email-address" error={errors.email} style={styles.field}
          />
          <InputField
            label="Password" placeholder="Enter your password" value={password}
            onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: undefined })); }}
            leftIcon="lock-closed-outline"
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword(s => !s)}
            secureTextEntry={!showPassword} error={errors.password} style={styles.field}
          />
          <TouchableOpacity style={styles.forgotRow} onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
          <PrimaryButton label="Sign In" onPress={handleLogin} loading={loading} style={styles.primaryBtn} />
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>
          <PrimaryButton
            label="Continue with Google"
            onPress={handleGoogleLogin}
            loading={googleLoading}
            variant="outline" icon="logo-google" style={styles.googleBtn}
          />
          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.signupLink}>Sign Up</Text>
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
  welcomeTitle: { fontSize: 26, fontWeight: '700', color: '#FFFFFF', marginTop: 16 },
  welcomeSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  card: { marginTop: -32, marginHorizontal: 20, backgroundColor: Colors.cardSurface, borderRadius: 24, padding: 24, ...Shadow, marginBottom: 20 },
  formTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 24 },
  field: { marginBottom: 16 },
  forgotRow: { alignSelf: 'flex-end', marginTop: 4, marginBottom: 4 },
  forgotText: { fontSize: 13, color: Colors.primaryBlue, fontWeight: '500' },
  primaryBtn: { width: '100%', marginTop: 20 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.borderDefault },
  dividerText: { fontSize: 13, color: Colors.textTertiary, marginHorizontal: 12 },
  googleBtn: { width: '100%' },
  signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  signupText: { fontSize: 14, color: Colors.textSecondary },
  signupLink: { fontSize: 14, fontWeight: '600', color: Colors.primaryBlue },
});

export default LoginScreen;
