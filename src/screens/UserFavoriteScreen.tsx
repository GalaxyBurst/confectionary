import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet
} from 'react-native';
import apiClient from '../api/client';
import { Recipe } from '../types/types';
import { useAuth } from '../context/AuthContext';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/types';
import theme from '../styles/theme'; // Import the theme

type UserFavoriteScreenNavigationProp = StackNavigationProp<RootStackParamList, 'UserFavorites'>;
type Props = {
  navigation: UserFavoriteScreenNavigationProp;
};

// Component-specific styles that don't belong in the global theme
const styles = StyleSheet.create({
  refreshingContainer: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  emptyContainer: {
    ...theme.errorContainer,
    minHeight: 200,
  },
  emptyText: {
    ...theme.placeholderText,
    textAlign: 'center',
    fontStyle: 'italic',
    fontSize: 16,
  },
  retryButton: {
    ...theme.button,
    minWidth: 120,
  },
});

const UserFavoriteScreen: React.FC<Props> = ({ navigation }) => {
  const { isAuthenticated, token } = useAuth();
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  
  const fetchFavorites = async () => {
    try {
      setError('');
      setLoading(true);
      if (!isAuthenticated || !token) {
        navigation.navigate('Login');
        return;
      }
      const response = await apiClient.get('/favorites');
      if (response.data.success && Array.isArray(response.data.favorites)) {
        setFavorites(response.data.favorites);
      } else {
        setFavorites([]);
        setError('No favorites found');
      }
    } catch (err: any) {
      setFavorites([]);
      setError(err.response?.data?.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchFavorites();
    } else {
      navigation.navigate('Login');
    }
  }, [isAuthenticated]);
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchFavorites();
  };
  
  const renderRecipeItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity 
      style={theme.recipeCard}
      onPress={() => navigation.navigate('RecipeDetail', { id: item.id })}
    >
      {item.photo_url ? (
        <Image 
          source={{ uri: item.photo_url }} 
          style={theme.recipeImage}
          defaultSource={require('../../assets/placeholder.png')}
        />
      ) : (
        <View style={theme.placeholderImage}>
          <Text style={theme.placeholderText}>No Image</Text>
        </View>
      )}
      <Text style={theme.recipeName} numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );
  
  const renderError = () => (
    <View style={theme.errorContainer}>
      <Text style={theme.errorText}>{error}</Text>
      <TouchableOpacity 
        style={styles.retryButton} 
        onPress={fetchFavorites}
      >
        <Text style={theme.buttonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
  
  // Only show full-screen loading for initial load
  if (loading && !refreshing) {
    return (
      <View style={theme.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text>Loading favorites...</Text>
      </View>
    );
  }
  
  return (
    <View style={theme.container}>
      <Text style={[theme.heading, { marginVertical: theme.spacing.xl }]}>Your Favorite Recipes</Text>
      <FlatList
        data={favorites}
        renderItem={renderRecipeItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={() => error ? renderError() : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't added any recipes to favorites yet</Text>
          </View>
        )}
        ListHeaderComponent={loading && refreshing ? (
          <View style={styles.refreshingContainer}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text>Refreshing...</Text>
          </View>
        ) : null}
      />
    </View>
  );
};

export default UserFavoriteScreen;