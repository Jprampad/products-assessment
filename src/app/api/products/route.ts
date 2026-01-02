import { NextResponse } from 'next/server';
import { fetchAllProducts } from '@/lib/api/products';

/**
 * GET /api/products
 * Returns all products from DummyJSON API
 */
export async function GET() {
  const startTime = Date.now();
  
  try {
    console.log('[API] [GET /api/products] Request received');
    const data = await fetchAllProducts();
    
    const duration = Date.now() - startTime;
    console.log(`[API] [GET /api/products] Success - ${data.products.length} products fetched in ${duration}ms`);
    
    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('[API] [GET /api/products] Error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      duration: `${duration}ms`,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch products',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

