// Product types based on DummyJSON API structure
export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string;
  sku: string;
  weight: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: Array<{
    rating: number;
    comment: string;
    date: string;
    reviewerName: string;
    reviewerEmail: string;
  }>;
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: {
    createdAt: string;
    updatedAt: string;
    barcode: string;
    qrCode: string;
  };
  images: string[];
  thumbnail: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

// Aggregated data types for insights
export interface CategoryStats {
  category: string;
  count: number;
  averagePrice: number;
  totalValue: number;
  averageRating: number;
}

export interface PriceInsights {
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  medianPrice: number;
}

export interface StockInsights {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  averageStock: number;
}

export interface ProductInsights {
  categoryStats: CategoryStats[];
  priceInsights: PriceInsights;
  stockInsights: StockInsights;
  topRatedProducts: Product[];
  mostCommonCategory: string;
}

