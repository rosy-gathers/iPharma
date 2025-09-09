import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import { BuyerController } from '../../controllers/BuyerController';
import { ProductController } from '../../controllers/ProductController';
import { AuthController } from '../../controllers/AuthController';

const CartPage: React.FC = () => {
  const [cart, setCart] = useState(() => BuyerController.getCartWithProducts());
  const [loading, setLoading] = useState(false);
  const [processingCheckout, setProcessingCheckout] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const currentUser = AuthController.getCurrentUser();

  if (!currentUser || currentUser.role !== 'buyer') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <ShoppingCart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h2 className="text-xl font-medium text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-500">Please log in as a buyer to access your cart.</p>
        </div>
      </div>
    );
  }

  const refreshCart = () => {
    setCart(BuyerController.getCartWithProducts());
  };

  const updateQuantity = async (productId: string, newQuantity: number) => {
    setLoading(true);
    const result = await BuyerController.updateCartItemQuantity(productId, newQuantity);
    
    if (result.success) {
      refreshCart();
      showMessage('success', result.message);
    } else {
      showMessage('error', result.message);
    }
    setLoading(false);
  };

  const removeFromCart = async (productId: string) => {
    if (!confirm('Are you sure you want to remove this item from your cart?')) {
      return;
    }

    setLoading(true);
    const result = await BuyerController.removeFromCart(productId);
    
    if (result.success) {
      refreshCart();
      showMessage('success', 'Item removed from cart');
    } else {
      showMessage('error', result.message);
    }
    setLoading(false);
  };

  const handleCheckout = async () => {
    if (!cart || cart.products.length === 0) {
      showMessage('error', 'Your cart is empty');
      return;
    }

    if (!confirm('Are you sure you want to proceed with checkout? This will process your order and update stock.')) {
      return;
    }

    setProcessingCheckout(true);
    const result = await BuyerController.checkout();
    
    if (result.success) {
      refreshCart();
      showMessage('success', `${result.message} Total: ${ProductController.formatPrice(result.orderTotal || 0)}`);
    } else {
      showMessage('error', result.message);
    }
    setProcessingCheckout(false);
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // Calculate totals
  const subtotal = cart?.products.reduce((sum, item) => {
    return sum + (item.product.price * item.cartItem.quantity);
  }, 0) || 0;

  const deliveryCharge = subtotal > 1000 ? 0 : 50; // Free delivery over 1000 BDT
  const total = subtotal + deliveryCharge;

  if (!cart || cart.products.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-16">
          <ShoppingCart className="mx-auto h-16 w-16 text-gray-400 mb-6" />
          <h2 className="text-2xl font-medium text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Cart</h1>
        <p className="text-gray-600">
          {cart.products.length} {cart.products.length === 1 ? 'item' : 'items'} in your cart
        </p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 mr-2" />
            ) : (
              <AlertCircle className="w-5 h-5 mr-2" />
            )}
            <p className="text-sm">{message.text}</p>
          </div>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8">
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Cart Items</h3>
            </div>

            <div className="divide-y divide-gray-200">
              {cart.products.map(({ product, cartItem }) => {
                const itemTotal = product.price * cartItem.quantity;
                const stockStatus = ProductController.getStockStatus(product.stock);
                const maxQuantity = Math.min(product.stock, 10); // Limit to available stock, max 10

                return (
                  <div key={cartItem.id} className="p-6">
                    <div className="flex items-start space-x-4">
                      {/* Product Image */}
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80?text=Image';
                        }}
                      />

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-medium text-gray-900 mb-1">
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {product.category}
                        </p>
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                          {product.description}
                        </p>

                        {/* Stock Status */}
                        <div className={`text-sm font-medium mb-3 ${stockStatus.color}`}>
                          {stockStatus.status} ({product.stock} available)
                        </div>

                        {/* Price */}
                        <div className="text-xl font-bold text-blue-600 mb-4">
                          {ProductController.formatPrice(product.price)} each
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-700">Quantity:</span>
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                                disabled={loading || cartItem.quantity <= 1}
                                className="p-2 text-gray-600 hover:text-gray-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-4 py-2 text-center min-w-[3rem] border-x border-gray-300">
                                {cartItem.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                                disabled={loading || cartItem.quantity >= maxQuantity}
                                className="p-2 text-gray-600 hover:text-gray-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            {cartItem.quantity >= maxQuantity && (
                              <span className="text-xs text-orange-600">Max quantity reached</span>
                            )}
                          </div>

                          <button
                            onClick={() => removeFromCart(product.id)}
                            disabled={loading}
                            className="flex items-center text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Remove
                          </button>
                        </div>

                        {/* Item Total */}
                        <div className="mt-4 text-right">
                          <span className="text-lg font-bold text-gray-900">
                            Total: {ProductController.formatPrice(itemTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4 mt-8 lg:mt-0">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Order Summary</h3>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Subtotal ({cart.products.reduce((sum, item) => sum + item.cartItem.quantity, 0)} items)
                </span>
                <span className="font-medium">
                  {ProductController.formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <div className="text-gray-600">
                  <span>Delivery Charge</span>
                  {subtotal > 1000 && (
                    <div className="text-xs text-green-600">Free delivery over ৳1000</div>
                  )}
                </div>
                <span className={`font-medium ${deliveryCharge === 0 ? 'text-green-600' : ''}`}>
                  {deliveryCharge === 0 ? 'FREE' : ProductController.formatPrice(deliveryCharge)}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-blue-600">
                    {ProductController.formatPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => {
                if (window.dispatchEvent) {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'checkout' } }));
                }
              }}
              disabled={processingCheckout || cart.products.some(item => item.product.stock < item.cartItem.quantity)}
              className={`w-full flex items-center justify-center px-6 py-3 rounded-lg font-medium text-white transition-colors ${
                processingCheckout || cart.products.some(item => item.product.stock < item.cartItem.quantity)
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Proceed to Checkout
            </button>

            {/* Checkout Info */}
            <div className="mt-4 text-xs text-gray-500">
              <p>• Secure checkout with encrypted payment</p>
              <p>• Free delivery on orders over ৳1000</p>
              <p>• Stock will be reserved during checkout</p>
            </div>
          </div>

          {/* Continue Shopping */}
          <div className="mt-6">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;