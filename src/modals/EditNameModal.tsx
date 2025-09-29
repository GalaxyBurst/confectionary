import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Button, Alert } from 'react-native';
import commonStyles from '../styles/theme';
import apiClient from '../api/client';

interface EditNameModalProps {
  visible: boolean;
  onClose: () => void;
  currentName: string;
  onNameUpdated: (newName: string) => void;
}

const EditNameModal: React.FC<EditNameModalProps> = ({ 
  visible, 
  onClose, 
  currentName, 
  onNameUpdated 
}) => {
  const [name, setName] = useState(currentName);
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    setLoading(true);
    try {
      const response = await apiClient.put('/users/profile', {
        name
      });
      if (response.data.success) {
        onNameUpdated(name);
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update name');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update name');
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
          <Text style={commonStyles.modalTitle}>Edit Name</Text>
          <TextInput
            style={commonStyles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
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

export default EditNameModal;