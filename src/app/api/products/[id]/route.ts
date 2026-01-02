import { NextResponse } from 'next/server';
import { fetchProductById } from '@/lib/api/products';

/**
 * GET /api/products/[id]
 * Returns a single product by ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);

    if (isNaN(productId)) {
      console.warn(`[API] [GET /api/products/${id}] Invalid product ID provided`);
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid product ID',
        },
        { status: 400 }
      );
    }

    console.log(`[API] [GET /api/products/${productId}] Request received`);
    const product = await fetchProductById(productId);

    const duration = Date.now() - startTime;
    console.log(`[API] [GET /api/products/${productId}] Success - "${product.title}" fetched in ${duration}ms`);

    return NextResponse.json({
      success: true,
      data: product,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    const { id } = await params;
    console.error(`[API] [GET /api/products/${id}] Error:`, {
      message: error instanceof Error ? error.message : 'Unknown error',
      duration: `${duration}ms`,
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch product',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

