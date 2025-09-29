// src/screens/RegisterScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/types';
import theme from '../styles/theme';
import { colors } from '../styles/theme';

type RegisterScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Register'
>;
type RegisterScreenProps = {
  navigation: RegisterScreenNavigationProp;
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  
  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const response = await apiClient.post('/auth/register', {
        name,
        email,
        password
      });
      if (response.data.success) {
        Alert.alert('Success', 'Registration successful! Logging you in...', [
          { 
            text: 'OK', 
            onPress: async () => {
              await login(response.data.token);
              navigation.navigate('Home');
            }
          }
        ]);
      } else {
        Alert.alert('Error', response.data.message || 'Registration failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View style={theme.paddedContainer}>
      <Text style={theme.heading}>Create Account</Text>
      <TextInput
        style={theme.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#888"
        editable={!loading}
      />
      <TextInput
        style={theme.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#888"
        editable={!loading}
      />
      <TextInput
        style={theme.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#888"
        editable={!loading}
      />
      <Button 
        title={loading ? "Registering..." : "Register"} 
        onPress={handleRegister} 
        disabled={loading}
        color={colors.primary}
      />
      <Button 
        title="Already have an account? Login" 
        onPress={() => navigation.navigate('Login')} 
        color="#888"
        disabled={loading}
      />
    </View>
  );
};

export default RegisterScreen;