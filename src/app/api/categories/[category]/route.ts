import { NextResponse } from 'next/server';
import { fetchProductsByCategory } from '@/lib/api/products';

/**
 * GET /api/categories/[category]
 * Returns all products in a specific category
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  const startTime = Date.now();
  
  try {
    const { category } = await params;
    const decodedCategory = decodeURIComponent(category);

    console.log(`[API] [GET /api/categories/${decodedCategory}] Request received`);
    const data = await fetchProductsByCategory(decodedCategory);

    const duration = Date.now() - startTime;
    console.log(`[API] [GET /api/categories/${decodedCategory}] Success - ${data.products.length} products fetched in ${duration}ms`);

    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    const { category } = await params;
    const decodedCategory = decodeURIComponent(category);
    console.error(`[API] [GET /api/categories/${decodedCategory}] Error:`, {
      message: error instanceof Error ? error.message : 'Unknown error',
      duration: `${duration}ms`,
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch products by category',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

