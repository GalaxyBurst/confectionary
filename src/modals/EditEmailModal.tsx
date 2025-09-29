import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Button, Alert } from 'react-native';
import  commonStyles from '../styles/theme';
import apiClient from '../api/client';

interface EditEmailModalProps {
  visible: boolean;
  onClose: () => void;
  currentEmail: string;
  onEmailUpdated: (newEmail: string) => void;
}

const EditEmailModal: React.FC<EditEmailModalProps> = ({ 
  visible, 
  onClose, 
  currentEmail, 
  onEmailUpdated 
}) => {
  const [email, setEmail] = useState(currentEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Email cannot be empty');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (!currentPassword) {
      Alert.alert('Error', 'Current password is required');
      return;
    }
    setLoading(true);
    try {
      const response = await apiClient.put('/users/profile', {
        email,
        currentPassword
      });
      if (response.data.success) {
        onEmailUpdated(email);
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update email');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update email');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={commonStyles.modalContainer}>
        <View style={commonStyles.modalContent}>
          <Text style={commonStyles.modalTitle}>Change Email</Text>
          <TextInput
            style={commonStyles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="New email address"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#888"
          />
          <TextInput
            style={commonStyles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Current password"
            secureTextEntry
            placeholderTextColor="#888"
          />
          <View style={commonStyles.buttonRow}>
            <Button 
              title="Cancel" 
              onPress={onClose} 
              color="#888"
            />
            <Button 
              title={loading ? "Saving..." : "Save"} 
              onPress={handleSubmit} 
              color="#7B3F00"
              disabled={loading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default EditEmailModal;