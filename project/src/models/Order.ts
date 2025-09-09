export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export type OrderStatus = 'Processing' | 'On Delivery' | 'Delivered';

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  address: string;
  paymentMethod: 'Cash on Delivery' | 'PayPal' | 'Credit Card';
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class OrderModel {
  private static readonly STORAGE_KEY = 'ipharma_orders';

  static getAllOrders(): Order[] {
    const orders = localStorage.getItem(this.STORAGE_KEY);
    return orders ? JSON.parse(orders) : [];
  }

  static getOrderById(id: string): Order | null {
    const orders = this.getAllOrders();
    return orders.find(order => order.id === id) || null;
  }

  static getOrdersByUserId(userId: string): Order[] {
    return this.getAllOrders().filter(order => order.userId === userId);
  }

  static createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Order {
    const orders = this.getAllOrders();
    const newOrder: Order = {
      ...order,
      id: Date.now().toString(),
      status: 'Processing',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    orders.push(newOrder);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(orders));
    return newOrder;
  }

  static updateOrderStatus(id: string, status: OrderStatus): Order | null {
    const orders = this.getAllOrders();
    const index = orders.findIndex(order => order.id === id);
    if (index === -1) return null;
    orders[index].status = status;
    orders[index].updatedAt = new Date();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(orders));
    return orders[index];
  }
}
