import { StyleSheet, ViewStyle, TextStyle } from 'react-native';

// Color palette - extracted from your codebase
export const colors = {
  primary: '#7B3F00',
  primaryLight: '#FFF8F0',
  secondary: '#E74C3C',
  background: '#fff',
  surface: '#f8f8f8',
  text: '#333',
  textSecondary: '#666',
  placeholder: '#888',
  error: '#E74C3C',
  success: '#27AE60',
  border: '#ddd',
  overlay: 'rgba(0,0,0,0.5)',
};

// Spacing scale
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

// Typography
export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    lineHeight: 32,
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    lineHeight: 28,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
  },
};

// First define base styles without circular references
const cardStyle: ViewStyle = {
  backgroundColor: colors.background,
  borderRadius: 8,
  overflow: 'hidden',
  elevation: 3,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
};

// Common component styles
const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  paddedContainer: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  rowSpaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
  },
  section: {
    padding: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  filterIndicatorText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600' as const,
  },
  card: {
    ...cardStyle,
  },
  cardContent: {
    padding: spacing.md,
  },
  input: {
    height: 40,
    borderColor: colors.border,
    borderWidth: 1,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 4,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.background,
    fontWeight: 'bold' as const,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.overlay,
  },
  modalContent: {
    backgroundColor: colors.background,
    width: '80%',
    padding: spacing.lg,
    borderRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  categoryButton: {
    flex: 1,
    marginHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  activeCategoryButton: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.text,
    includeFontPadding: false,
    textAlign: 'center',
    // CRITICAL FIX: Added lineHeight to ensure text renders properly
    lineHeight: 20,
  },
  activeCategoryText: {
    color: colors.background,
    fontWeight: 'bold' as const,
    includeFontPadding: false,
    textAlign: 'center',
    // CRITICAL FIX: Added lineHeight to match inactive state
    lineHeight: 20,
  },
  recipeCard: {
    flex: 1,
    margin: spacing.sm,
    ...cardStyle,
  },
  recipeImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#f5f5f5',
  },
  placeholderImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: colors.placeholder,
    fontSize: 12,
  },
  recipeName: {
    padding: spacing.md,
    ...typography.body,
    fontWeight: '500' as const,
    textAlign: 'center',
    height: 45,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  statItem: {
    width: '22%',
    aspectRatio: 1,
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    ...typography.body,
    fontWeight: 'bold' as const,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    marginBottom: spacing.md,
    textAlign: 'center',
    color: colors.text,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
    minHeight: 100,
  },
  statIconText: {
    fontSize: 16,
    color: colors.primary,
  },
});

const theme = {
  colors,
  spacing,
  typography,
  ...commonStyles
};

export default theme;