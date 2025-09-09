import React, { useState } from 'react';
import { OrderModel, Order } from '../../models/Order';

const OrderTrackingPage: React.FC = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    if (!orderId.trim()) {
      setError('Please enter an order ID.');
      return;
    }
    const found = OrderModel.getOrderById(orderId.trim());
    if (found) {
      setOrder(found);
    } else {
      setError('Order not found. Please check your order ID.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6 text-center">Track Your Order</h1>
      <form onSubmit={handleTrack} className="mb-8 flex flex-col items-center space-y-4">
        <input
          type="text"
          placeholder="Enter your order ID"
          value={orderId}
          onChange={e => setOrderId(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 w-full max-w-md"
        >
          Track Order
        </button>
      </form>
      {error && <div className="text-red-600 text-center mb-4">{error}</div>}
      {order && (
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-green-700">Order Details</h2>
          <div className="mb-2"><span className="font-medium">Order ID:</span> <span className="font-mono">{order.id}</span></div>
          <div className="mb-2"><span className="font-medium">Status:</span> <span className="text-blue-700 font-semibold">{order.status}</span></div>
          <div className="mb-2"><span className="font-medium">Placed On:</span> {new Date(order.createdAt).toLocaleString()}</div>
          <div className="mb-2"><span className="font-medium">Payment:</span> {order.paymentMethod}</div>
          <div className="mb-2"><span className="font-medium">Delivery Address:</span> {order.address}</div>
          <div className="mb-4">
            <span className="font-medium">Items:</span>
            <ul className="divide-y divide-gray-200 mt-2">
              {order.items.map(item => (
                <li key={item.productId} className="flex items-center py-2">
                  <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded mr-3 border" onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48?text=Image'; }} />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                  </div>
                  <div className="font-bold text-blue-600">৳{(item.price * item.quantity).toFixed(2)}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div className="mt-8 text-center">
        <button className="px-6 py-2 bg-gray-200 rounded-lg text-gray-700 hover:bg-gray-300" onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'home' } }))}>
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
