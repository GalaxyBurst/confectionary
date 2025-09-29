import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal
} from 'react-native';
import apiClient from '../api/client';
import { Recipe } from '../types/types';
import theme from '../styles/theme'; 

const CATEGORIES = ['Cake', 'Pie', 'Cookie', 'Frozen', 'Custard', 'Other'] as const;
type Category = typeof CATEGORIES[number];
type SearchType = 'name' | 'ingredient';
type HomeScreenProps = {
  navigation: any;
};
const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('name');
  const [isSearching, setIsSearching] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const searchInputRef = useRef<TextInput>(null);
  
  const fetchRecipes = async () => {
    try {
      setError('');
      setLoading(true);
      let response;
      if (searchTerm.trim()) {
        const params: Record<string, string> = {};
        if (searchType === 'name') {
          params.name = searchTerm;
        } else {
          params.ingredient = searchTerm;
        }
        if (selectedCategory) {
          params.category = selectedCategory;
        }
        response = await apiClient.get('/recipes/search', { params });
        setIsSearching(true);
      } else if (selectedCategory) {
        response = await apiClient.get('/recipes/search', {
          params: { category: selectedCategory }
        });
        setIsSearching(false);
      } else {
        response = await apiClient.get('/recipes');
        setIsSearching(false);
      }
      if (response.data.success && Array.isArray(response.data.recipes)) {
        setRecipes(response.data.recipes);
        if (searchTerm.trim() && response.data.recipes.length === 0) {
          setError(`No results found for "${searchTerm}"`);
        }
      } else {
        setRecipes([]);
        setError('Failed to load recipes');
      }
    } catch (err: any) {
      setRecipes([]);
      setError(err.response?.data?.message || 
              (searchTerm ? `No results found for "${searchTerm}"` : 'Failed to load recipes'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm === '' || searchTerm.length >= 2) {
        fetchRecipes();
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [selectedCategory, searchTerm, searchType]);
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchRecipes();
  };
  
  const handleCategoryPress = (category: Category) => {
    setSelectedCategory(prev => prev === category ? null : category);
  };
  
  const clearSearch = () => {
    setSearchTerm('');
    setIsSearching(false);
    setError('');
    if (searchInputRef.current) {
      searchInputRef.current.clear();
    }
  };
  
  const renderCategoryButton = (category: Category) => (
    <TouchableOpacity
      key={category}
      style={[
        theme.categoryButton,
        selectedCategory === category && theme.activeCategoryButton
      ]}
      onPress={() => handleCategoryPress(category)}
    >
      <Text style={[
        theme.categoryText,
        selectedCategory === category && theme.activeCategoryText
      ]}>
        {category}
      </Text>
    </TouchableOpacity>
  );
  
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
      <View style={theme.row}>
        <TouchableOpacity 
          style={[theme.button, { flex: 1, marginRight: theme.spacing.sm }]} 
          onPress={clearSearch}
        >
          <Text style={theme.buttonText}>Clear Search</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[theme.secondaryButton, { flex: 1 }]} 
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[theme.buttonText, { color: theme.colors.text }]}>Show All Recipes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  if (loading && !refreshing && !isSearching) {
    return (
      <View style={theme.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text>Loading recipes...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Category Filter Grid - 2x3 layout with increased row spacing */}
      <View style={styles.categoryGrid}>
        <View style={theme.rowSpaceBetween}>
          {CATEGORIES.slice(0, 3).map(category => renderCategoryButton(category))}
        </View>
        <View style={theme.rowSpaceBetween}>
          {CATEGORIES.slice(3).map(category => renderCategoryButton(category))}
        </View>
      </View>
      
      {/* Search Bar */}
      <View style={theme.row}>
        <View style={styles.searchWrapper}>
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            placeholder="Search recipes..."
            placeholderTextColor={theme.colors.placeholder}
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {searchTerm ? (
            <TouchableOpacity 
              style={styles.clearSearchButton}
              onPress={clearSearch}
            >
              <Text style={styles.clearSearchText}>×</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity 
          style={styles.searchTypeButton}
          onPress={() => setSearchModalVisible(true)}
        >
          <Text style={styles.searchTypeText}>
            Search by: {searchType === 'name' ? 'Name' : 'Ingredient'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Search Mode Indicator */}
      {isSearching ? (
        <View style={styles.filterIndicator}>
          <Text style={theme.filterIndicatorText}>
            Results for "{searchTerm}" {selectedCategory ? `in ${selectedCategory}` : ''}
          </Text>
          <TouchableOpacity onPress={clearSearch}>
            <Text style={theme.filterIndicatorText}>Clear search</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory ? (
        <View style={styles.filterIndicator}>
          <Text style={theme.filterIndicatorText}>Showing: {selectedCategory} recipes</Text>
          <TouchableOpacity onPress={() => setSelectedCategory(null)}>
            <Text style={theme.filterIndicatorText}>Clear filter</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={[theme.heading, { color: theme.colors.primary }]}>All Recipes</Text>
      )}
      
      {/* Recipe List */}
      <FlatList
        data={recipes}
        renderItem={renderRecipeItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={() => error ? renderError() : (
          searchTerm && !loading ? (
            <View style={theme.errorContainer}>
              <Text style={theme.placeholderText}>No recipes match your search</Text>
            </View>
          ) : null
        )}
        ListHeaderComponent={loading && refreshing ? (
          <View style={styles.refreshingContainer}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text>Refreshing...</Text>
          </View>
        ) : null}
      />
      
      {/* Search Type Modal */}
      <Modal
        visible={searchModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <TouchableOpacity 
          style={theme.modalContainer}
          activeOpacity={1}
          onPress={() => setSearchModalVisible(false)}
        >
          <View style={theme.modalContent}>
            <Text style={theme.modalTitle}>Search By</Text>
            <TouchableOpacity
              style={[
                theme.categoryButton,
                searchType === 'name' && theme.activeCategoryButton,
                styles.modalButton
              ]}
              onPress={() => {
                setSearchType('name');
                setSearchModalVisible(false);
              }}
            >
              <Text style={[
                theme.categoryText,
                searchType === 'name' && theme.activeCategoryText
              ]}>
                Name
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                theme.categoryButton,
                searchType === 'ingredient' && theme.activeCategoryButton,
                styles.modalButton
              ]}
              onPress={() => {
                setSearchType('ingredient');
                setSearchModalVisible(false);
              }}
            >
              <Text style={[
                theme.categoryText,
                searchType === 'ingredient' && theme.activeCategoryText
              ]}>
                Ingredient
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                theme.categoryButton,
                styles.modalCloseButton
              ]}
              onPress={() => setSearchModalVisible(false)}
            >
              <Text style={[
                theme.categoryText,
                { color: theme.colors.text }
              ]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...theme.container,
    padding: theme.spacing.sm,
  },
  categoryGrid: {
    marginBottom: theme.spacing.sm,
    rowGap: theme.spacing.md,
  },
  searchWrapper: {
    flex: 1,
    position: 'relative',
  },
  searchInput: {
    ...theme.input,
    borderRadius: 20,
    fontSize: 16,
    backgroundColor: theme.colors.background,
  },
  clearSearchButton: {
    position: 'absolute',
    right: theme.spacing.sm,
    top: theme.spacing.sm,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearSearchText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.placeholder,
  },
  searchTypeButton: {
    width: 150,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    marginLeft: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchTypeText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500' as const,
    textAlign: 'center',
  },
  filterIndicator: {
    ...theme.rowSpaceBetween,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  listContainer: {
    paddingBottom: theme.spacing.xxl,
  },
  refreshingContainer: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  modalButton: {
    width: '100%',
    marginVertical: theme.spacing.xs,
    flex: undefined,
    marginHorizontal: 0,
  },
  modalCloseButton: {
    width: '100%',
    marginTop: theme.spacing.sm,
    flex: undefined,
    marginHorizontal: 0,
  }
});

export default HomeScreen;