import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import EditNameModal from '../modals/EditNameModal';
import EditEmailModal from '../modals/EditEmailModal';
import EditPasswordModal from '../modals/EditPasswordModal';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/types';
import theme from '../styles/theme'; // Import the theme

// Define the props for UserScreen
type UserScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'User'>;
};

// Component-specific styles that don't belong in the global theme
const styles = {
  title: {
    ...theme.heading,
    marginVertical: theme.spacing.xxl,
  },
  profileSection: {
    ...theme.section,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.xxl,
  },
  infoItem: {
    ...theme.rowSpaceBetween,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  infoLabel: {
    fontWeight: 'bold' as const,
    width: 80,
  },
  infoValue: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  buttonContainer: {
    marginTop: theme.spacing.xl,
  },
};

const UserScreen: React.FC<UserScreenProps> = ({ navigation }) => {
  const { token, logout, isAuthenticated } = useAuth();
  // ALL HOOKS MUST BE CALLED UNCONDITIONALLY AT THE TOP LEVEL
  const [userData, setUserData] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [error, setError] = useState('');
  
  // CORRECT: This effect is always called, regardless of authentication state
  React.useEffect(() => {
    if (isAuthenticated && token) {
      fetchUserProfile();
    } else if (!isAuthenticated) {
      // Handle redirection when not authenticated
      const timer = setTimeout(() => {
        navigation.navigate('Home');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, token, navigation]);
  
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/profile');
      if (response.data.success && response.data.user) {
        setUserData(response.data.user);
      } else {
        setError('Failed to load user profile');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };
  
  const handleLogout = async () => {
    await logout();
    navigation.navigate('Home');
  };
  
  // Now it's safe to return early because all hooks have been called
  if (!isAuthenticated) {
    return (
      <View style={theme.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text>Redirecting to home...</Text>
      </View>
    );
  }
  
  if (loading) {
    return (
      <View style={theme.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text>Loading profile...</Text>
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={theme.container}>
        <Text style={theme.errorText}>{error}</Text>
        <Button 
          title="Try Again" 
          onPress={fetchUserProfile} 
          color={theme.colors.primary}
        />
      </View>
    );
  }
  
  return (
    <View style={theme.paddedContainer}>
      <Text style={styles.title}>My Account</Text>
      <View style={styles.profileSection}>
        <Text style={theme.sectionTitle}>Profile Information</Text>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Name:</Text>
          <Text style={styles.infoValue}>{userData?.name}</Text>
          <Button 
            title="Edit" 
            onPress={() => setShowNameModal(true)} 
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Email:</Text>
          <Text style={styles.infoValue}>{userData?.email}</Text>
          <Button 
            title="Edit" 
            onPress={() => setShowEmailModal(true)} 
            color={theme.colors.primary}
          />
        </View>
        {/* Moved My Favorites button to be inside the Profile Information box */}
        <View style={styles.buttonContainer}>
          <Button 
            title="My Favorites" 
            onPress={() => navigation.navigate('UserFavorites')} 
            color={theme.colors.primary}
          />
        </View>
      </View>
      <View style={styles.profileSection}>
        <Text style={theme.sectionTitle}>Account Settings</Text>
        <View style={styles.buttonContainer}>
          <Button 
            title="Change Password" 
            onPress={() => setShowPasswordModal(true)} 
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.buttonContainer}>
          <Button 
            title="Logout" 
            onPress={handleLogout} 
            color={theme.colors.error}
          />
        </View>
      </View>
      {/* Modals */}
      {userData && (
        <>
          <EditNameModal 
            visible={showNameModal} 
            onClose={() => setShowNameModal(false)} 
            currentName={userData.name}
            onNameUpdated={(newName) => {
              setUserData({ ...userData, name: newName });
              setShowNameModal(false);
            }}
          />
          <EditEmailModal 
            visible={showEmailModal} 
            onClose={() => setShowEmailModal(false)} 
            currentEmail={userData.email}
            onEmailUpdated={(newEmail) => {
              setUserData({ ...userData, email: newEmail });
              setShowEmailModal(false);
            }}
          />
          <EditPasswordModal 
            visible={showPasswordModal} 
            onClose={() => setShowPasswordModal(false)} 
          />
        </>
      )}
    </View>
  );
};

export default UserScreen;