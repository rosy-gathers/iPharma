import React from 'react';
import { ShoppingCart, Package, AlertCircle } from 'lucide-react';
import { Product } from '../../models/Product';
import { ProductController } from '../../controllers/ProductController';
import { BuyerController } from '../../controllers/BuyerController';
import { AuthController } from '../../controllers/AuthController';

interface ProductCardProps {
  product: Product;
  onAddToCart?: () => void;
  showAddToCart?: boolean;
  compact?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onAddToCart,
  showAddToCart = false,
  compact = false 
}) => {
  const stockStatus = ProductController.getStockStatus(product.stock);
  const currentUser = AuthController.getCurrentUser();
  const canAddToCart = showAddToCart && currentUser?.role === 'buyer' && product.stock > 0;

  const handleAddToCart = async () => {
    if (!canAddToCart) return;

    const result = await BuyerController.addToCart(product.id, 1);
    if (result.success) {
      onAddToCart?.();
    } else {
      alert(result.message);
    }
  };

  const getCategoryColor = (category: Product['category']) => {
    switch (category) {
      case 'Medicines':
        return 'bg-red-100 text-red-800';
      case 'Hygiene products':
        return 'bg-blue-100 text-blue-800';
      case 'Medical equipment':
        return 'bg-purple-100 text-purple-800';
      case 'Skin products':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden ${compact ? 'h-auto' : 'h-full'}`}>
      <div className="relative">
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className={`w-full object-cover ${compact ? 'h-32' : 'h-48'}`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/3683051/pexels-photo-3683051.jpeg';
          }}
        />
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(product.category)}`}>
            {product.category}
          </span>
        </div>
        {product.stock <= 5 && (
          <div className="absolute top-2 left-2">
            <div className="flex items-center bg-red-500 text-white px-2 py-1 rounded-full text-xs">
              <AlertCircle className="w-3 h-3 mr-1" />
              {product.stock === 0 ? 'Out of Stock' : 'Low Stock'}
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className={`font-semibold text-gray-800 mb-2 ${compact ? 'text-sm' : 'text-lg'}`}>
          {product.name}
        </h3>
        
        {!compact && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-3">
          <div className="text-2xl font-bold text-blue-600">
            {ProductController.formatPrice(product.price)}
          </div>
          <div className="flex items-center text-sm">
            <Package className="w-4 h-4 mr-1 text-gray-500" />
            <span className={stockStatus.color}>
              {product.stock} {product.stock === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        <div className={`text-sm mb-3 ${stockStatus.color} font-medium`}>
          {stockStatus.status}
        </div>

        {canAddToCart && (
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-colors ${
              product.stock === 0
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;