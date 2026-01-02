import { NextResponse } from 'next/server';
import { fetchAllProducts } from '@/lib/api/products';
import { generateProductInsights } from '@/lib/analytics/insights';

/**
 * GET /api/insights
 * Returns aggregated insights and analytics about products
 * Includes:
 * - Category statistics (count, average price, total value)
 * - Price insights (average, min, max, median)
 * - Stock insights (in stock, low stock, out of stock)
 * - Top-rated products
 * - Most common category
 */
export async function GET() {
  const startTime = Date.now();
  
  try {
    console.log('[API] [GET /api/insights] Request received - generating product insights');
    
    // Fetch all products
    const { products } = await fetchAllProducts();

    // Generate comprehensive insights
    const insights = generateProductInsights(products);

    const duration = Date.now() - startTime;
    console.log(`[API] [GET /api/insights] Success - analyzed ${products.length} products, ${insights.categoryStats.length} categories in ${duration}ms`);
    console.log(`[API] [GET /api/insights] Top category: ${insights.mostCommonCategory}`);

    return NextResponse.json({
      success: true,
      data: insights,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('[API] [GET /api/insights] Error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      duration: `${duration}ms`,
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate insights',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

