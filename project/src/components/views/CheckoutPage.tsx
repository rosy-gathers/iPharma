import React, { useState } from 'react';
import { BuyerController } from '../../controllers/BuyerController';
import { AuthController } from '../../controllers/AuthController';
import { OrderModel, OrderItem } from '../../models/Order';
import { ProductController } from '../../controllers/ProductController';

const CheckoutPage: React.FC = () => {
  const currentUser = AuthController.getCurrentUser();
  const cartData = BuyerController.getCartWithProducts();
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'PayPal' | 'Credit Card'>('Cash on Delivery');
  const [processing, setProcessing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Payment details state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');

  // If order placed, show success regardless of cart state
  if (orderId) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <h2 className="text-2xl font-bold mb-2 text-green-700">Order Placed Successfully!</h2>
        <p className="text-gray-700 mb-4">Thank you for your purchase.</p>
        <div className="bg-white shadow rounded-lg p-6 inline-block text-left">
          <div className="mb-2"><span className="font-medium">Order ID:</span> <span className="font-mono">{orderId}</span></div>
          <div className="mb-2"><span className="font-medium">Delivery Address:</span> {address}</div>
          <div className="mb-4"><span className="font-medium">Payment Method:</span> {paymentMethod}</div>
          <div className="text-sm text-gray-600">Keep your Order ID to track your order status.</div>
        </div>
        <div className="mt-6 flex justify-center space-x-3">
          <button
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'track-order' } }))}
          >
            Track This Order
          </button>
          <button
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'home' } }))}
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'buyer' || !cartData || cartData.products.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Checkout Unavailable</h2>
        <p className="text-gray-600">You must be logged in as a buyer and have items in your cart to proceed to checkout.</p>
      </div>
    );
  }

  const cartItems: OrderItem[] = cartData.products.map(({ product, cartItem }) => ({
    productId: product.id,
    name: product.name,
    price: product.price,
    quantity: cartItem.quantity,
    imageUrl: product.imageUrl,
  }));

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = subtotal > 1000 ? 0 : 50;
  const total = subtotal + deliveryCharge;

  const validatePayment = (): string | null => {
    if (paymentMethod === 'Credit Card') {
      if (!/^\d{12,19}$/.test(cardNumber.replace(/\s+/g, ''))) return 'Enter a valid card number (12-19 digits).';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) return 'Enter expiry as MM/YY.';
      if (!/^\d{3,4}$/.test(cardCvv)) return 'Enter a valid CVV.';
    }
    if (paymentMethod === 'PayPal') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalEmail)) return 'Enter a valid PayPal email.';
    }
    return null;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!address.trim()) {
      setError('Please enter a delivery address.');
      return;
    }
    const paymentError = validatePayment();
    if (paymentError) {
      setError(paymentError);
      return;
    }

    setProcessing(true);
    try {
      const order = OrderModel.createOrder({
        userId: currentUser.id,
        items: cartItems,
        address,
        paymentMethod,
      });
      // Clear cart items explicitly
      if (cartData && cartData.products.length > 0) {
        await Promise.all(
          cartData.products.map(({ product }) => BuyerController.removeFromCart(product.id))
        );
      }
      try { sessionStorage.setItem('ipharma_last_order_id', order.id); } catch {}
      setOrderId(order.id);
    } catch {
      setError('Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <form onSubmit={handlePlaceOrder} className="bg-white shadow-md rounded-lg p-6 space-y-6">
        {/* Cart Items Summary */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <ul className="divide-y divide-gray-200 mb-4">
            {cartItems.map(item => (
              <li key={item.productId} className="flex items-center py-3">
                <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded mr-4 border" />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{item.name}</div>
                  <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                </div>
                <div className="font-bold text-blue-600">{ProductController.formatPrice(item.price * item.quantity)}</div>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-sm mb-1">
            <span>Subtotal</span>
            <span>{ProductController.formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm mb-1">
            <span>Delivery Charge</span>
            <span>{deliveryCharge === 0 ? 'FREE' : ProductController.formatPrice(deliveryCharge)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
            <span>Total</span>
            <span className="text-blue-700">{ProductController.formatPrice(total)}</span>
          </div>
        </div>
        {/* Address Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Address</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            rows={3}
            value={address}
            onChange={e => setAddress(e.target.value)}
            required
          />
        </div>
        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
          <div className="flex space-x-4">
            {(['Cash on Delivery', 'PayPal', 'Credit Card'] as const).map(method => (
              <label key={method} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                  className="form-radio text-blue-600"
                />
                <span>{method}</span>
              </label>
            ))}
          </div>
        </div>
        {/* Dynamic Payment Details */}
        {paymentMethod === 'Credit Card' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
              <input
                type="text"
                value={cardNumber}
                onChange={e => setCardNumber(e.target.value)}
                placeholder="1234123412341234"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expiry (MM/YY)</label>
              <input
                type="text"
                value={cardExpiry}
                onChange={e => setCardExpiry(e.target.value)}
                placeholder="MM/YY"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
              <input
                type="password"
                value={cardCvv}
                onChange={e => setCardCvv(e.target.value)}
                placeholder="123"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}
        {paymentMethod === 'PayPal' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">PayPal Email</label>
            <input
              type="email"
              value={paypalEmail}
              onChange={e => setPaypalEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
        {/* Error */}
        {error && <div className="text-red-600 text-sm">{error}</div>}
        {/* Place Order Button */}
        <button
          type="submit"
          disabled={processing}
          className={`w-full px-6 py-3 rounded-lg font-medium text-white transition-colors ${processing ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}
        >
          {processing ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
};

export default CheckoutPage;
