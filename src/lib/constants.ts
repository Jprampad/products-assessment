/**
 * Application-wide constants and configuration
 */

// API Configuration
export const API_CONFIG = {
  DUMMYJSON_BASE_URL: 'https://dummyjson.com',
  CACHE_REVALIDATION_TIME: 300, // 5 minutes in seconds
  CATEGORIES_CACHE_TIME: 3600, // 1 hour in seconds
} as const;

// Stock thresholds for color coding
export const STOCK_THRESHOLDS = {
  OUT_OF_STOCK: 0,
  LOW_STOCK: 20,
} as const;

// UI Configuration
export const UI_CONFIG = {
  TOP_RATED_LIMIT: 5,
  MAX_CATEGORY_DISPLAY: 10,
  MAX_REVIEWS_DISPLAY: 3,
} as const;

// Color schemes for stock status
export const STOCK_COLORS = {
  IN_STOCK: 'bg-green-100 text-green-800',
  LOW_STOCK: 'bg-yellow-100 text-yellow-800',
  OUT_OF_STOCK: 'bg-red-100 text-red-800',
} as const;

