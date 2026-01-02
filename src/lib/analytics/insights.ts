import { Product, CategoryStats, PriceInsights, StockInsights, ProductInsights } from '@/types/product';

/**
 * Calculates statistics grouped by category
 * @param products - Array of products
 * @returns Array of category statistics
 */
export function calculateCategoryStats(products: Product[]): CategoryStats[] {
  const categoryMap = new Map<string, Product[]>();

  // Group products by category
  products.forEach(product => {
    if (!categoryMap.has(product.category)) {
      categoryMap.set(product.category, []);
    }
    categoryMap.get(product.category)!.push(product);
  });

  // Calculate stats for each category
  const stats: CategoryStats[] = Array.from(categoryMap.entries()).map(([category, items]) => {
    const count = items.length;
    const totalPrice = items.reduce((sum, p) => sum + p.price, 0);
    const totalValue = items.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const totalRating = items.reduce((sum, p) => sum + p.rating, 0);

    return {
      category,
      count,
      averagePrice: totalPrice / count,
      totalValue,
      averageRating: totalRating / count,
    };
  });

  // Sort by count descending
  return stats.sort((a, b) => b.count - a.count);
}

/**
 * Calculates price-related insights
 * @param products - Array of products
 * @returns Price insights
 */
export function calculatePriceInsights(products: Product[]): PriceInsights {
  const prices = products.map(p => p.price).sort((a, b) => a - b);
  const sum = prices.reduce((acc, price) => acc + price, 0);
  
  return {
    averagePrice: sum / prices.length,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    medianPrice: prices.length % 2 === 0
      ? (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2
      : prices[Math.floor(prices.length / 2)],
  };
}

/**
 * Calculates stock-related insights
 * @param products - Array of products
 * @returns Stock insights
 */
export function calculateStockInsights(products: Product[]): StockInsights {
  const totalProducts = products.length;
  const stocks = products.map(p => p.stock);
  const totalStock = stocks.reduce((sum, stock) => sum + stock, 0);
  
  const inStock = products.filter(p => p.stock > 20).length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 20).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  return {
    totalProducts,
    inStock,
    lowStock,
    outOfStock,
    averageStock: totalStock / totalProducts,
  };
}

/**
 * Gets top-rated products
 * @param products - Array of products
 * @param limit - Number of top products to return
 * @returns Array of top-rated products
 */
export function getTopRatedProducts(products: Product[], limit: number = 5): Product[] {
  return [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

/**
 * Finds the most common category
 * @param categoryStats - Array of category statistics
 * @returns Name of the most common category
 */
export function getMostCommonCategory(categoryStats: CategoryStats[]): string {
  if (categoryStats.length === 0) return 'N/A';
  return categoryStats[0].category;
}

/**
 * Generates comprehensive product insights
 * @param products - Array of products
 * @returns Complete product insights
 */
export function generateProductInsights(products: Product[]): ProductInsights {
  const categoryStats = calculateCategoryStats(products);
  const priceInsights = calculatePriceInsights(products);
  const stockInsights = calculateStockInsights(products);
  const topRatedProducts = getTopRatedProducts(products);
  const mostCommonCategory = getMostCommonCategory(categoryStats);

  return {
    categoryStats,
    priceInsights,
    stockInsights,
    topRatedProducts,
    mostCommonCategory,
  };
}

