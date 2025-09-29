import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Button, Alert } from 'react-native';
import commonStyles from '../styles/theme';
import apiClient from '../api/client';

interface EditPasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

const EditPasswordModal: React.FC<EditPasswordModalProps> = ({ 
  visible, 
  onClose 
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'All fields are required');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const response = await apiClient.put('/users/profile', {
        currentPassword,
        newPassword
      });
      if (response.data.success) {
        Alert.alert('Success', 'Password updated successfully', [
          { text: 'OK', onPress: onClose }
        ]);
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update password');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update password');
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
          <Text style={commonStyles.modalTitle}>Change Password</Text>
          <TextInput
            style={commonStyles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Current password"
            secureTextEntry
            placeholderTextColor="#888"
          />
          <TextInput
            style={commonStyles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="New password"
            secureTextEntry
            placeholderTextColor="#888"
          />
          <TextInput
            style={commonStyles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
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

export default EditPasswordModal;