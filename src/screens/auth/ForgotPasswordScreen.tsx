import React, { useState, useRef } from 'react';
import {
  View, Text, Image, SafeAreaView, ScrollView,
  Animated, StyleSheet, StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors } from '../../theme/colors';
import { sendPasswordReset } from '../../services/authService';

const ForgotPasswordScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const checkScale = useRef(new Animated.Value(0)).current;

  const validate = (): boolean => {
    if (!email.trim()) { setError('Email is required'); return false; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email address'); return false; }
    setError('');
    return true;
  };

  const handleSend = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setLoading(false);
      setSent(true);
      Animated.spring(checkScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }).start();
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Forgot Password" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {sent ? (
          <View style={styles.successContainer}>
            <Animated.View style={{ transform: [{ scale: checkScale }] }}>
              <Icon name="checkmark-circle" size={80} color={Colors.primaryGreen} />
            </Animated.View>
            <Text style={styles.successTitle}>Email Sent!</Text>
            <Text style={styles.successBody}>Check your inbox and follow the link to reset your password.</Text>
            <View style={styles.backBtn}>
              <PrimaryButton label="Back to Sign In" onPress={() => navigation.navigate('Login')} variant="outline" />
            </View>
          </View>
        ) : (
          <View style={styles.formContainer}>
            <Image source={require('../../assets/images/splash_logo.png')} style={styles.illustration} resizeMode="contain" />
            <Text style={styles.title}>Reset Your Password</Text>
            <Text style={styles.subtitle}>Enter your registered email. We will send you a reset link right away.</Text>
            <View style={styles.fieldWrapper}>
              <InputField
                label="Email Address" placeholder="you@example.com" value={email}
                onChangeText={t => { setEmail(t); setError(''); }}
                leftIcon="mail-outline" keyboardType="email-address" error={error}
              />
            </View>
            <View style={styles.sendBtn}>
              <PrimaryButton label="Send Reset Link" onPress={handleSend} loading={loading} />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { flexGrow: 1 },
  formContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60, paddingTop: 20 },
  illustration: { width: 220, height: 180, marginBottom: 32 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 10, lineHeight: 22 },
  fieldWrapper: { width: '100%', marginTop: 28 },
  sendBtn: { width: '100%', marginTop: 20 },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60, paddingTop: 40 },
  successTitle: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginTop: 16, textAlign: 'center' },
  successBody: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginTop: 12 },
  backBtn: { width: '100%', marginTop: 24 },
});

export default ForgotPasswordScreen;
