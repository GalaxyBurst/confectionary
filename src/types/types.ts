export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  User: undefined;
  UserFavorites: undefined;
  Authenticated: undefined;
  Unauthenticated: undefined;
  RecipeDetail: { id: number };
};

export interface Recipe {
  id: number;
  name: string;
  category: string;
  prep_time_min: number;
  cook_time_min: number;
  difficulty: string;
  portions: number;
  instructions: string;  // ADD THIS PROPERTY
  photo_url: string | null;
  created_at: string;
  user_id: string;
  user_name: string;
  ingredients: Array<{  // ADD THIS PROPERTY
    id: number;
    name: string;
    quantity: string;
    unit: string | null;
  }>;
}