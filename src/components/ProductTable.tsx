'use client';

import React from 'react';
import { Product } from '@/types/product';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils/format';
import { useRouter } from 'next/navigation';

interface ProductTableProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
  selectedProductId?: number;
}

type SortField = 'category' | 'price' | 'rating' | 'stock';
type SortDirection = 'asc' | 'desc';

// SortIcon component moved outside to avoid creation during render
const SortIcon = ({ 
  field, 
  sortField, 
  sortDirection 
}: { 
  field: SortField; 
  sortField: SortField | null; 
  sortDirection: SortDirection;
}) => {
  if (sortField !== field) {
    // No sorting active - show sort icon on hover
    return (
      <svg className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  }

  // Active sorting - show direction
  return sortDirection === 'asc' ? (
    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
  ) : (
    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
};

export default function ProductTable({ products }: ProductTableProps) {
  const router = useRouter();
  const [sortField, setSortField] = React.useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('asc');

  const handleProductClick = (productId: number) => {
    // Navigate to product page with 'from' query param to remember we came from products tab
    router.push(`/product/${productId}?from=products`);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Cycle through: asc → desc → null (no sort)
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        // Reset to no sorting
        setSortField(null);
        setSortDirection('asc');
      }
    } else {
      // Set new field and start with ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedProducts = React.useMemo(() => {
    if (!sortField) return products;

    return [...products].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'rating':
          aValue = a.rating;
          bValue = b.rating;
          break;
        case 'stock':
          aValue = a.stock;
          bValue = b.stock;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [products, sortField, sortDirection]);

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Product
            </th>
            <th className="px-6 py-3 text-left">
              <button
                onClick={() => handleSort('category')}
                className={`group flex items-center gap-1 text-xs font-medium uppercase tracking-wider transition-colors ${
                  sortField === 'category'
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Category
                <SortIcon field="category" sortField={sortField} sortDirection={sortDirection} />
              </button>
            </th>
            <th className="px-6 py-3 text-left">
              <button
                onClick={() => handleSort('price')}
                className={`group flex items-center gap-1 text-xs font-medium uppercase tracking-wider transition-colors ${
                  sortField === 'price'
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Price
                <SortIcon field="price" sortField={sortField} sortDirection={sortDirection} />
              </button>
            </th>
            <th className="px-6 py-3 text-left">
              <button
                onClick={() => handleSort('rating')}
                className={`group flex items-center gap-1 text-xs font-medium uppercase tracking-wider transition-colors ${
                  sortField === 'rating'
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Rating
                <SortIcon field="rating" sortField={sortField} sortDirection={sortDirection} />
              </button>
            </th>
            <th className="px-6 py-3 text-left">
              <button
                onClick={() => handleSort('stock')}
                className={`group flex items-center gap-1 text-xs font-medium uppercase tracking-wider transition-colors ${
                  sortField === 'stock'
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Stock
                <SortIcon field="stock" sortField={sortField} sortDirection={sortDirection} />
              </button>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedProducts.map((product) => (
            <tr
              key={product.id}
              onClick={() => handleProductClick(product.id)}
              className="cursor-pointer hover:bg-blue-50 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-12 w-12 relative">
                    <Image
                      src={product.thumbnail}
                      alt={product.title}
                      fill
                      className="rounded object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {product.title}
                    </div>
                    <div className="text-sm text-gray-500">
                      {product.brand || 'No brand'}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                  {product.category}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(product.price)}
                {product.discountPercentage > 0 && (
                  <span className="ml-2 text-xs text-green-600">
                    -{product.discountPercentage.toFixed(0)}%
                  </span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <span className="text-yellow-400 mr-1">★</span>
                  <span className="text-sm text-gray-900">
                    {product.rating.toFixed(1)}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    product.stock === 0
                      ? 'bg-red-100 text-red-800'
                      : product.stock <= 20
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {product.stock} units
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


