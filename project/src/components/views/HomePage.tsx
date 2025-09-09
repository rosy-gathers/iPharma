import React, { useState, useMemo } from 'react';
import { ProductController } from '../../controllers/ProductController';
import { Product } from '../../models/Product';
import ProductCard from '../common/ProductCard';
import { Filter, RefreshCw } from 'lucide-react';

interface HomePageProps {
  searchQuery?: string;
  onRefresh?: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ searchQuery = '', onRefresh }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const allProducts = ProductController.getAllProducts();
  const categories = ProductController.getCategories();

  // Filter and search products
  const filteredProducts = useMemo(() => {
    let products = allProducts;

    // Filter by search query
    if (searchQuery.trim()) {
      products = ProductController.searchProducts(searchQuery);
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      products = products.filter(product => product.category === selectedCategory);
    }

    // Sort products
    products = [...products].sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'stock':
          return b.stock - a.stock;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return products;
  }, [allProducts, searchQuery, selectedCategory, sortBy]);

  // Symptom-based products
  const symptomProducts = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return ProductController.searchBySymptom(searchQuery.trim());
  }, [searchQuery, allProducts]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    onRefresh?.();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const getCategoryStats = () => {
    const stats: Record<string, number> = {
      all: allProducts.length
    };
    
    categories.forEach(category => {
      stats[category] = allProducts.filter(p => p.category === category).length;
    });
    
    return stats;
  };

  const categoryStats = getCategoryStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl text-white p-8 mb-8">
        <div className="max-w-4xl">
          <h1 className="text-4xl font-bold mb-4">
            Welcome to iPharma
          </h1>
          <p className="text-xl text-blue-100 mb-6">
            Your trusted online pharmacy for medicines, medical equipment, and health products.
            All prices in Bangladeshi Taka (BDT) with fast delivery across Bangladesh.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{allProducts.length}+</div>
              <div className="text-sm text-blue-100">Products</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">4</div>
              <div className="text-sm text-blue-100">Categories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">24/7</div>
              <div className="text-sm text-blue-100">Support</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Fast</div>
              <div className="text-sm text-blue-100">Delivery</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories ({categoryStats.all})</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category} ({categoryStats[category]})
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="name">Sort by Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="stock">Stock: High to Low</option>
          </select>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">
            {filteredProducts.length} products found
            {searchQuery && (
              <span className="ml-2 font-medium">
                for "{searchQuery}"
              </span>
            )}
          </span>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Symptom-based Recommendations */}
      {searchQuery && symptomProducts.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-green-700 mb-4">Recommended for your symptom</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {symptomProducts.map(product => (
              <ProductCard
                key={product.id + '-symptom'}
                product={product}
                showAddToCart={true}
                onAddToCart={handleRefresh}
              />
            ))}
          </div>
        </div>
      )}
      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showAddToCart={true}
              onAddToCart={handleRefresh}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.175-5.5-2.709m0 0c-.441-.605-.68-1.346-.68-2.141 0-1.93 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5c0 .795-.239 1.536-.68 2.141z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">
            {searchQuery ? 'No products found for your search' : 'No products available'}
          </h3>
          <p className="text-gray-500">
            {searchQuery 
              ? 'Try adjusting your search terms or filters' 
              : 'Products will appear here once added by administrators'
            }
          </p>
          {searchQuery && (
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* Category Highlights */}
      {!searchQuery && filteredProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => {
              const categoryProducts = allProducts.filter(p => p.category === category);
              const avgPrice = categoryProducts.length > 0 
                ? categoryProducts.reduce((sum, p) => sum + p.price, 0) / categoryProducts.length 
                : 0;

              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                    selectedCategory === category
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h3 className="font-semibold text-gray-800 mb-1">{category}</h3>
                  <p className="text-sm text-gray-600">
                    {categoryProducts.length} products
                  </p>
                  {avgPrice > 0 && (
                    <p className="text-sm text-blue-600 font-medium">
                      Avg: {ProductController.formatPrice(avgPrice)}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;