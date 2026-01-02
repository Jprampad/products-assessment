import { Product, ProductsResponse } from '@/types/product';

const DUMMYJSON_API_BASE = 'https://dummyjson.com';

/**
 * Fetches all products from DummyJSON API
 * @param limit - Number of products to fetch (default: 0 means all)
 * @returns ProductsResponse with all products
 */
export async function fetchAllProducts(limit: number = 0): Promise<ProductsResponse> {
  try {
    const url = limit > 0 
      ? `${DUMMYJSON_API_BASE}/products?limit=${limit}` 
      : `${DUMMYJSON_API_BASE}/products?limit=0`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 } // Cache for 5 minutes
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data: ProductsResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

/**
 * Fetches a single product by ID
 * @param id - Product ID
 * @returns Product details
 */
export async function fetchProductById(id: number): Promise<Product> {
  try {
    const response = await fetch(`${DUMMYJSON_API_BASE}/products/${id}`, {
      next: { revalidate: 300 }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch product ${id}: ${response.statusText}`);
    }

    const data: Product = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    throw error;
  }
}

/**
 * Fetches products by category
 * @param category - Product category
 * @returns ProductsResponse filtered by category
 */
export async function fetchProductsByCategory(category: string): Promise<ProductsResponse> {
  try {
    const response = await fetch(`${DUMMYJSON_API_BASE}/products/category/${category}`, {
      next: { revalidate: 300 }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products for category ${category}: ${response.statusText}`);
    }

    const data: ProductsResponse = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching products for category ${category}:`, error);
    throw error;
  }
}

/**
 * Fetches all available categories
 * @returns Array of category names
 */
export async function fetchCategories(): Promise<string[]> {
  try {
    const response = await fetch(`${DUMMYJSON_API_BASE}/products/categories`, {
      next: { revalidate: 3600 } // Cache categories for 1 hour
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.statusText}`);
    }

    const data: string[] = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
}

