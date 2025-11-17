import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Image,
} from 'react-native';
import { toast } from '../utils/toast';
import { useDispatch } from 'react-redux';
import { useLoginUserMutation } from '../store/services/user.api';
import { IResponse } from '../types/type';
import { setTokens } from '../store/reducers/authReducer';

const { width } = Dimensions.get('window');

const PRIMARY = '#FA8C39'; // orange from web
const SECONDARY_BG = '#EAF6FF'; // left panel color
const DARK_TEXT = '#1F2937';
const LIGHT_CARD_BG = '#FFFFFF';
const INPUT_BG = '#F7FAFC';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginUser] = useLoginUserMutation();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    try {
      // Simulate API call
      setIsLoading(true);
      const response = (await loginUser({
        email: email.trim(),
        password,
      }).unwrap()) as unknown as IResponse;
      if (response.success && response.data) {
        const { accessToken, refreshToken, user } = response.data;

        if (!accessToken) {
          toast.error('Missing tokens in response');
          return;
        }

        toast.success(response.message);
        dispatch(
          setTokens({
            accessToken,
            refreshToken,
            user: user ?? {},
          }),
        );
      }
    } catch (error) {
      console.error('Login failed:', error);
      toast.error('Login failed. Please check your credentials.');
    }
    setIsLoading(false);
    // Navigation handled automatically by your app
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        {/* Right Login Card */}
        <View style={styles.rightSection}>
          <View style={styles.loginCard}>
            <Text style={styles.collegeName}>
              National Fire Service College
            </Text>
            <Text style={styles.portalTitle}>Placement Portal</Text>
            {/* --- Logo on top of title --- */}
            <Image
              source={require('../assets/images/logo.png')} // change the path if needed
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.portalTitle}>Sign in to your account</Text>

            <View style={styles.form}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9AA4B2"
              />

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholderTextColor="#9AA4B2"
              />

              <TouchableOpacity
                style={[styles.primaryButton, isLoading && styles.disabledBtn]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Sign In</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6F8',
  },
  page: {
    flexDirection: width > 900 ? 'row' : 'column',
    minHeight: '100%',
  },
  leftSection: {
    flex: 1,
    backgroundColor: SECONDARY_BG,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  collegeName: {
    fontSize: 20,
    color: DARK_TEXT,
    fontWeight: '700',
    textAlign: 'center',
  },
  portalTitle: {
    fontSize: 16,
    color: PRIMARY,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroBox: {
    width: '90%',
    backgroundColor: LIGHT_CARD_BG,
    borderRadius: 8,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  heroHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: DARK_TEXT,
    marginBottom: 6,
    textAlign: 'center',
  },
  heroText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
  },
  rightSection: {
    height: '100%',
    flex: 1,
    width: width > 900 ? 420 : '100%',
    minWidth: width > 900 ? 420 : 'auto',
    padding: 24,
    backgroundColor: LIGHT_CARD_BG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 300,
    height: 300,
    marginBottom: 50,
    marginTop: 50,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: DARK_TEXT,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 18,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 13,
    color: DARK_TEXT,
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    backgroundColor: INPUT_BG,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6EEF6',
    marginBottom: 12,
    fontSize: 15,
    color: DARK_TEXT,
  },
  primaryButton: {
    backgroundColor: PRIMARY,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  demoHint: {
    marginTop: 18,
    padding: 12,
    backgroundColor: '#EAF7FA',
    borderRadius: 8,
  },
  demoHintText: {
    textAlign: 'center',
    color: PRIMARY,
    fontSize: 13,
  },
});
