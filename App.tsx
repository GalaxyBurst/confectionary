import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, NavigationContainerRef, useNavigation } from '@react-navigation/native';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import UserScreen from './src/screens/UserScreen';
import RecipeDetailScreen from './src/screens/RecipeDetailScreen';
import UserFavoriteScreen from './src/screens/UserFavoriteScreen'; // Added import for UserFavoriteScreen
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useRef } from 'react';
import { RootStackParamList } from './src/types/types';

const Stack = createStackNavigator<RootStackParamList>();

const AccountButton = () => {
  const { isAuthenticated } = useAuth();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  
  return (
    <TouchableOpacity 
      style={styles.headerButton}
      onPress={() => {
        if (isAuthenticated) {
          navigation.navigate('User');
        } else {
          navigation.navigate('Login');
        }
      }}
    >
      <Text style={styles.headerButtonText}>
        {isAuthenticated ? 'Account' : 'Login'}
      </Text>
    </TouchableOpacity>
  );
};

// Create a separate component for navigation that can use the auth context
const AppNavigator = () => {
  const { setNavigationRef, isAuthenticated } = useAuth();
  // FIX: Use this pattern for ref initialization
  const navRef = useRef<NavigationContainerRef<RootStackParamList> | null>(null);
  const routeNameRef = useRef<string | undefined>(undefined);
  
  return (
    <NavigationContainer<RootStackParamList>
      ref={(containerRef) => {
        // Handle the ref safely
        if (containerRef) {
          setNavigationRef(containerRef);
          navRef.current = containerRef;
        }
      }}
      onReady={() => {
        routeNameRef.current = navRef.current?.getCurrentRoute()?.name;
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#FFF8F0',
          },
          headerTintColor: '#7B3F00',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          // FIXED: Wrap AccountButton in a function to ensure it re-renders with updated auth state
          headerRight: () => <AccountButton />,
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Confectionary' }}
        />
        {/* Added RecipeDetail screen */}
        <Stack.Screen 
          name="RecipeDetail" 
          component={RecipeDetailScreen} 
          options={{ title: 'Recipe Details' }}
        />
        {/* Added UserFavorite screen */}
        <Stack.Screen 
          name="UserFavorites" 
          component={UserFavoriteScreen} 
          options={{ title: 'My Favorites' }}
        />
        {!isAuthenticated && (
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ title: 'Sign In' }}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen} 
              options={{ title: 'Create Account' }}
            />
          </>
        )}
        {isAuthenticated && (
          <Stack.Screen 
            name="User" 
            component={UserScreen} 
            options={{ title: 'My Account' }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  headerButton: {
    marginRight: 15,
  },
  headerButtonText: {
    color: '#7B3F00',
    fontWeight: 'bold',
    fontSize: 16,
  }
});

export default App;