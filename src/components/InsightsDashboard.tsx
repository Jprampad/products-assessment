'use client';

import { ProductInsights, Product } from '@/types/product';
import { formatCurrency } from '@/lib/utils/format';
import { PieChart, BarChart } from '@mantine/charts';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

interface InsightsDashboardProps {
  insights: ProductInsights;
  products: Product[];
}

export default function InsightsDashboard({ insights, products }: InsightsDashboardProps) {
  const { categoryStats, priceInsights, stockInsights, mostCommonCategory } = insights;
  const [activeStockTab, setActiveStockTab] = useState<'inStock' | 'lowStock' | 'outOfStock'>('inStock');
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryStats[0]?.category || '');
  const router = useRouter();

  // Filter products by stock status and sort by stock ascending
  const inStockProducts = products
    .filter(p => p.stock > 20)
    .sort((a, b) => a.stock - b.stock);
  
  const lowStockProducts = products
    .filter(p => p.stock >= 1 && p.stock <= 20)
    .sort((a, b) => a.stock - b.stock);
  
  const outOfStockProducts = products
    .filter(p => p.stock === 0)
    .sort((a, b) => a.stock - b.stock);

  // Prepare data for Stock Status Pie Chart
  const stockChartData = [
    { 
      name: 'Stock Normal', 
      value: stockInsights.inStock, 
      color: '#10b981' // green-500
    },
    { 
      name: 'Stock Bajo', 
      value: stockInsights.lowStock, 
      color: '#f59e0b' // yellow-500
    },
    { 
      name: 'Sin Stock', 
      value: stockInsights.outOfStock, 
      color: '#ef4444' // red-500
    },
  ];

  // Get current products based on active tab
  const getCurrentProducts = () => {
    switch (activeStockTab) {
      case 'inStock':
        return inStockProducts;
      case 'lowStock':
        return lowStockProducts;
      case 'outOfStock':
        return outOfStockProducts;
      default:
        return inStockProducts;
    }
  };

  // Create price histogram
  const priceHistogramData = useMemo(() => {
    // Define bins
    const bins = [
      { min: 0, max: 10, label: '$0-10' },
      { min: 10, max: 25, label: '$10-25' },
      { min: 25, max: 50, label: '$25-50' },
      { min: 50, max: 100, label: '$50-100' },
      { min: 100, max: 250, label: '$100-250' },
      { min: 250, max: 500, label: '$250-500' },
      { min: 500, max: 1000, label: '$500-1K' },
      { min: 1000, max: 2500, label: '$1K-2.5K' },
      { min: 2500, max: 5000, label: '$2.5K-5K' },
      { min: 5000, max: 10000, label: '$5K-10K' },
      { min: 10000, max: 50000, label: '$10K+' },
    ];

    // Count products in each bin
    const histogram = bins.map(bin => {
      const count = products.filter(p => p.price >= bin.min && p.price < bin.max).length;
      return {
        range: bin.label,
        'Number of Products': count,
      };
    });

    // Filter out empty bins for cleaner visualization
    return histogram.filter(item => item['Number of Products'] > 0);
  }, [products]);

  // Category histogram and ranking
  const categoryData = useMemo(() => {
    const categoryProducts = products.filter(p => p.category === selectedCategory);
    
    if (categoryProducts.length === 0) {
      return { histogram: [], ranking: [] };
    }

    // Get max price for this category (always start from 0)
    const prices = categoryProducts.map(p => p.price);
    const maxPrice = Math.max(...prices);
    
    // Create 6-8 bins dynamically from 0 to max price
    const numBins = Math.min(8, Math.max(5, categoryProducts.length));
    const binSize = maxPrice / numBins;
    
    const bins = Array.from({ length: numBins }, (_, i) => {
      const binMin = i * binSize;
      const binMax = i === numBins - 1 ? maxPrice + 1 : (i + 1) * binSize;
      
      // Format label based on price range
      let label;
      if (maxPrice <= 100) {
        // For low price ranges, show exact numbers
        label = `$${binMin.toFixed(0)}-${binMax.toFixed(0)}`;
      } else if (maxPrice <= 1000) {
        // For medium ranges, round to nearest 10
        label = `$${Math.round(binMin/10)*10}-${Math.round(binMax/10)*10}`;
      } else {
        // For high ranges, use K notation
        label = `$${(binMin/1000).toFixed(1)}K-${(binMax/1000).toFixed(1)}K`;
      }
      
      return {
        min: binMin,
        max: binMax,
        label
      };
    });

    // Count products in each bin
    const histogram = bins.map(bin => {
      const count = categoryProducts.filter(p => p.price >= bin.min && p.price < bin.max).length;
      return {
        range: bin.label,
        '# Products': count,
      };
    });

    // Ranking: sort products by price (descending)
    const ranking = [...categoryProducts].sort((a, b) => b.price - a.price);

    return { histogram, ranking };
  }, [products, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stockInsights.totalProducts}
              </p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Price</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {formatCurrency(priceInsights.averagePrice)}
              </p>
            </div>
            <div className="bg-green-100 rounded-full p-3">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Stock</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stockInsights.inStock}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {((stockInsights.inStock / stockInsights.totalProducts) * 100).toFixed(0)}% of total
              </p>
            </div>
            <div className="bg-emerald-100 rounded-full p-3">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Top Category</p>
              <p className="text-2xl font-bold text-gray-900 mt-2 capitalize">
                {mostCommonCategory}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {categoryStats[0]?.count || 0} products
              </p>
            </div>
            <div className="bg-purple-100 rounded-full p-3">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Price Distribution with Histogram */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Distribution</h3>
        
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-600">Minimum</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(priceInsights.minPrice)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Average</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(priceInsights.averagePrice)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Median</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(priceInsights.medianPrice)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Maximum</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(priceInsights.maxPrice)}</p>
          </div>
        </div>

        {/* Histogram */}
        <div className="mt-6">
          
          <BarChart
            h={300}
            data={priceHistogramData}
            dataKey="range"
            series={[
              { name: 'Number of Products', color: '#3b82f6' }
            ]}
            tickLine="y"
            gridAxis="y"
            withLegend
            legendProps={{ height: 50 }}
            xAxisLabel="Price Range"
            yAxisLabel="Number of Products"
          />
          
        </div>
      </div>

      {/* Stock Status with Pie Chart and Tabs */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Stock Status</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Pie Chart */}
          <div className="flex flex-col items-center justify-center">
            <PieChart
              data={stockChartData}
              withLabelsLine
              labelsPosition="outside"
              labelsType="percent"
              withLabels
              size={280}
              strokeWidth={1}
              withTooltip
              tooltipDataSource="segment"
            />
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Average Stock per Product: <span className="font-semibold text-gray-900">{stockInsights.averageStock.toFixed(1)} units</span>
              </p>
            </div>
          </div>

          {/* Right: Tabs with Product Lists */}
          <div className="flex flex-col">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-4">
              <button
                onClick={() => setActiveStockTab('inStock')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeStockTab === 'inStock'
                    ? 'border-b-2 border-green-500 text-green-600 bg-green-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span>In Stock</span>
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    {stockInsights.inStock}
                  </span>
                </div>
              </button>
              
              <button
                onClick={() => setActiveStockTab('lowStock')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeStockTab === 'lowStock'
                    ? 'border-b-2 border-yellow-500 text-yellow-600 bg-yellow-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span>Low Stock</span>
                  <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                    {stockInsights.lowStock}
                  </span>
                </div>
              </button>
              
              <button
                onClick={() => setActiveStockTab('outOfStock')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeStockTab === 'outOfStock'
                    ? 'border-b-2 border-red-500 text-red-600 bg-red-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span>Out of Stock</span>
                  <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                    {stockInsights.outOfStock}
                  </span>
                </div>
              </button>
            </div>

            {/* Product List */}
            <div className="flex-1 overflow-y-auto max-h-96">
              {getCurrentProducts().length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p>No products in this category</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {getCurrentProducts().map((product, index) => (
                    <div
                      key={product.id}
                      onClick={() => router.push(`/product/${product.id}?from=insights`)}
                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer group"
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold group-hover:bg-gray-700 transition-colors">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                          {product.title}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {product.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <span className="text-sm">★</span>
                          <span className="text-sm font-semibold text-gray-900">
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                        <div className={`text-sm font-bold ${
                          activeStockTab === 'inStock' 
                            ? 'text-green-600' 
                            : activeStockTab === 'lowStock' 
                            ? 'text-yellow-600' 
                            : 'text-red-600'
                        }`}>
                          {product.stock} units
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown with Histogram and Ranking */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
        
        {/* Category Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Category</label>
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="block w-full px-4 py-3 pr-8 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer capitalize"
            >
              {categoryStats.map((stat) => (
                <option key={stat.category} value={stat.category} className="capitalize">
                  {stat.category} ({stat.count} products)
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Histogram */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4 capitalize">
              Price Distribution - {selectedCategory}
            </h4>
            {categoryData.histogram.length > 0 ? (
              <BarChart
                h={350}
                data={categoryData.histogram}
                dataKey="range"
                series={[
                  { name: '# Products', color: '#3b82f6' }
                ]}
                tickLine="y"
                gridAxis="y"
                withLegend
                legendProps={{ height: 50 }}
                xAxisLabel="Price Range"
                yAxisLabel="Number of Products"
              />
            ) : (
              <div className="h-[350px] flex items-center justify-center text-gray-500">
                <p>No products in this category</p>
              </div>
            )}
          </div>

          {/* Right: Product Ranking */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">
              Products Ranked by Price (Highest to Lowest)
            </h4>
            <div className="overflow-y-auto max-h-[350px] space-y-2">
              {categoryData.ranking.length > 0 ? (
                categoryData.ranking.map((product, index) => (
                  <div
                    key={product.id}
                    onClick={() => router.push(`/product/${product.id}?from=insights`)}
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer group"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold group-hover:bg-blue-700 transition-colors">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                        {product.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <span className="text-xs">★</span>
                          <span className="text-xs font-semibold text-gray-700">
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">•</span>
                        <div className="flex items-center gap-1">
                          {product.stock === 0 && (
                            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                          )}
                          <span className={`text-xs font-medium ${product.stock === 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            Stock: {product.stock}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-lg font-bold text-blue-600 group-hover:text-blue-700 transition-colors">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No products in this category</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

