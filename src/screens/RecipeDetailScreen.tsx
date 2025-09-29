import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  ScrollView, 
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { RouteProp, useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import apiClient from '../api/client';
import { RootStackParamList } from '../types/types';
import { Recipe } from '../types/types';
import { useAuth } from '../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../styles/theme'; // Import the theme

type RecipeDetailScreenRouteProp = RouteProp<RootStackParamList, 'RecipeDetail'>;
type RecipeDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RecipeDetail'>;
type Props = {
  route: RecipeDetailScreenRouteProp;
  navigation: RecipeDetailScreenNavigationProp;
};

// Type guard to check if error is an Axios error
interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
    status?: number;
  };
  message?: string;
}

const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    (
      ('response' in error && 
       typeof (error as ApiError).response === 'object' &&
       (error as ApiError).response !== null) ||
      'message' in error
    )
  );
};

const RecipeDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id } = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [headerKey, setHeaderKey] = useState(0); // Forces header refresh
  const { isAuthenticated } = useAuth();
  const navigationRef = useNavigation();
  
  // Function to refresh the header
  const refreshHeader = useCallback(() => {
    setHeaderKey(prev => prev + 1);
  }, []);
  
  const handleToggleFavorite = useCallback(async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    try {
      const newIsFavorite = !isFavorite;
      setIsFavorite(newIsFavorite);
      if (newIsFavorite) {
        await apiClient.post('/favorites', { recipeId: id });
      } else {
        await apiClient.delete(`/favorites/${id}`);
      }
      // Force header refresh
      refreshHeader();
    } catch (err: unknown) {
      console.error('Error updating favorites:', err);
      setIsFavorite(isFavorite); // Revert on error
      let errorMessage = '';
      // Properly handle the unknown error type
      if (isApiError(err) && err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      if (!errorMessage) {
        errorMessage = isFavorite 
          ? 'Failed to remove from favorites' 
          : 'Failed to add to favorites';
      }
      setError(errorMessage);
      setTimeout(() => setError(''), 3000);
    }
  }, [isAuthenticated, isFavorite, id, refreshHeader]);
  
  const checkIfFavorite = useCallback(async () => {
    try {
      const response = await apiClient.get('/favorites');
      if (response.data.success && Array.isArray(response.data.favorites)) {
        const isStillFavorite = response.data.favorites.some((fav: Recipe) => fav.id === id);
        setIsFavorite(isStillFavorite);
        setHeaderKey(prev => prev + 1); // Force header refresh
      }
    } catch (err: unknown) {
      console.log('Error checking favorites:', err);
      // Handle 401 specifically
      if (isApiError(err) && err.response?.status === 401) {
        setIsFavorite(false);
      }
    }
  }, [id]);
  
  const fetchRecipe = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/recipes/${id}`);
      if (response.data.success && response.data.recipe) {
        setRecipe(response.data.recipe);
      } else {
        setError('Failed to load recipe details');
      }
    } catch (err: unknown) {
      let errorMessage = 'Failed to load recipe details';
      if (isApiError(err) && err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [id]);
  
  // Check favorite status when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        checkIfFavorite();
      }
      return () => {};
    }, [isAuthenticated, checkIfFavorite])
  );
  
  // Set up navigation options
  useEffect(() => {
    // Set the title for the navigation header
    navigation.setOptions({ 
      title: 'Recipe Details',
      // Only show favorite button if user is authenticated
      headerRight: isAuthenticated ? () => (
        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
          key={`favorite-button-${headerKey}`}
        >
          <Text style={styles.favoriteIcon}>
            {isFavorite ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      ) : undefined
    });
    
    // Initial fetch
    fetchRecipe();
  }, [id, isAuthenticated, isFavorite, headerKey, handleToggleFavorite, fetchRecipe]);
  
  if (loading) {
    return (
      <SafeAreaView style={theme.container}>
        <View style={theme.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ color: theme.colors.primary, marginTop: theme.spacing.sm }}>Loading recipe details...</Text>
        </View>
      </SafeAreaView>
    );
  }
  
  if (error) {
    return (
      <SafeAreaView style={theme.container}>
        <View style={theme.errorContainer}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorIconText}>{error.includes('not found') ? '?' : '!'}</Text>
          </View>
          <Text style={theme.errorText}>{error}</Text>
          <TouchableOpacity style={theme.button} onPress={fetchRecipe}>
            <Text style={theme.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  if (!recipe) {
    return (
      <SafeAreaView style={theme.container}>
        <View style={theme.errorContainer}>
          <View style={[styles.errorIcon, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.errorIconText}>?</Text>
          </View>
          <Text style={theme.errorText}>Recipe not found</Text>
          <TouchableOpacity 
            style={[theme.button, styles.backButton]} 
            onPress={() => navigationRef.goBack()}
          >
            <Text style={theme.buttonText}>Back to Recipes</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={theme.container}>
      <ScrollView style={styles.scrollView}>
        {/* Recipe Image */}
        {recipe.photo_url ? (
          <Image 
            source={{ uri: recipe.photo_url }} 
            style={styles.recipeImage}
            defaultSource={require('../../assets/placeholder.png')}
          />
        ) : (
          <View style={theme.placeholderImage}>
            <Text style={theme.placeholderText}>No Image Available</Text>
          </View>
        )}
        
        {/* Recipe Header */}
        <View style={styles.header}>
          <Text style={styles.recipeName}>{recipe.name}</Text>
          <Text style={styles.category}>{recipe.category}</Text>
        </View>
        
        {/* Recipe Stats - now using updated theme styles */}
        <View style={theme.statsContainer}>
          <View style={theme.statItem}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>⏱</Text>
            </View>
            <Text style={theme.statValue}>{recipe.prep_time_min} min</Text>
            <Text style={theme.statLabel}>Prep</Text>
          </View>
          <View style={theme.statItem}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>🔥</Text>
            </View>
            <Text style={theme.statValue}>{recipe.cook_time_min} min</Text>
            <Text style={theme.statLabel}>Cook</Text>
          </View>
          <View style={theme.statItem}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>👩‍🍳</Text>
            </View>
            <Text style={theme.statValue}>{recipe.portions}</Text>
            <Text style={theme.statLabel}>Portions</Text>
          </View>
          <View style={theme.statItem}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>⭐</Text>
            </View>
            <Text style={theme.statValue}>{recipe.difficulty}</Text>
            <Text style={theme.statLabel}>Difficulty</Text>
          </View>
        </View>
        
        {/* CHANGED: Author section with proper spacing */}
        <View style={styles.authorContainer}>
          <Text style={styles.authorText}>Created by: {recipe.user_name}</Text>
          <Text style={styles.dateText}>
            {new Date(recipe.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
        </View>
        
        {/* Ingredients Section */}
        <View style={theme.section}>
          <View style={theme.sectionHeader}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>🥚</Text>
            </View>
            <Text style={theme.sectionTitle}>Ingredients</Text>
          </View>
          {recipe.ingredients && recipe.ingredients.length > 0 ? (
            <View style={styles.ingredientsList}>
              {recipe.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientItem}>
                  <View style={styles.ingredientBullet} />
                  <Text style={styles.ingredientText}>
                    {ingredient.quantity} {ingredient.unit ? ingredient.unit : ''} {ingredient.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={theme.placeholderText}>No ingredients listed</Text>
          )}
        </View>
        
        {/* Instructions Section */}
        <View style={theme.section}>
          <View style={theme.sectionHeader}>
            <View style={theme.statIcon}>
              <Text style={theme.statIconText}>📝</Text>
            </View>
            <Text style={theme.sectionTitle}>Instructions</Text>
          </View>
          {recipe.instructions ? (
            <Text style={styles.instructionsText}>{recipe.instructions}</Text>
          ) : (
            <Text style={theme.placeholderText}>No instructions provided</Text>
          )}
        </View>
        
        {/* Spacing at the bottom */}
        <View style={{ height: theme.spacing.md }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  recipeImage: {
    ...theme.recipeImage,
    height: 280,
  },
  placeholderImage: {
    ...theme.placeholderImage,
    height: 280,
  },
  header: {
    padding: theme.spacing.lg,
  },
  recipeName: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: 'bold' as const,
    marginBottom: theme.spacing.xs,
    color: theme.colors.text,
    lineHeight: theme.typography.h1.lineHeight,
  },
  category: {
    fontSize: theme.typography.h3.fontSize,
    color: theme.colors.primary,
    fontWeight: theme.typography.h3.fontWeight,
    backgroundColor: theme.colors.primaryLight,
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xs,
    borderRadius: 15,
    marginTop: theme.spacing.md,
  },
  // CHANGED: Removed negative margins and adjusted padding
  authorContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  authorText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    fontWeight: '500' as const,
  },
  dateText: {
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  ingredientsList: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: theme.spacing.md,
  },
  ingredientItem: {
    flexDirection: 'row',
    paddingVertical: theme.spacing.sm,
    alignItems: 'flex-start',
  },
  ingredientBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
    marginTop: 8,
    marginRight: theme.spacing.sm,
  },
  ingredientText: {
    fontSize: theme.typography.body.fontSize,
    lineHeight: theme.typography.body.lineHeight,
    flex: 1,
  },
  instructionsText: {
    fontSize: theme.typography.body.fontSize,
    lineHeight: theme.typography.body.lineHeight + 2,
    color: theme.colors.text,
  },
  errorIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorIconText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold' as const,
  },
  statIconText: {
    fontSize: 18,
  },
  sectionIconText: {
    fontSize: 18,
  },
  favoriteButton: {
    marginRight: theme.spacing.lg,
  },
  favoriteIcon: {
    fontSize: 24,
    color: theme.colors.error,
  },
  backButton: {
    marginTop: theme.spacing.md,
  }
});

export default RecipeDetailScreen;