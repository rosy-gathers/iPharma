export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  addedAt: Date;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

export class CartModel {
  private static readonly STORAGE_KEY = 'ipharma_carts';

  static getAllCarts(): Cart[] {
    const carts = localStorage.getItem(this.STORAGE_KEY);
    return carts ? JSON.parse(carts) : [];
  }

  static getCartByUserId(userId: string): Cart | null {
    const carts = this.getAllCarts();
    return carts.find(cart => cart.userId === userId) || null;
  }

  static createCart(userId: string): Cart {
    const carts = this.getAllCarts();
    const existingCart = carts.find(cart => cart.userId === userId);
    
    if (existingCart) return existingCart;

    const newCart: Cart = {
      id: Date.now().toString(),
      userId,
      items: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    carts.push(newCart);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carts));
    return newCart;
  }

  static addToCart(userId: string, productId: string, quantity: number): Cart | null {
    const carts = this.getAllCarts();
    let cart = carts.find(cart => cart.userId === userId);

    if (!cart) {
      cart = this.createCart(userId);
      return this.addToCart(userId, productId, quantity);
    }

    const existingItemIndex = cart.items.findIndex(item => item.productId === productId);

    if (existingItemIndex > -1) {
      const currentQty = cart.items[existingItemIndex].quantity;
      const nextQty = currentQty + quantity;
      cart.items[existingItemIndex].quantity = nextQty < 1 ? 1 : nextQty;
    } else {
      const newItem: CartItem = {
        id: Date.now().toString(),
        productId,
        quantity: quantity < 1 ? 1 : quantity,
        addedAt: new Date(),
      };
      cart.items.push(newItem);
    }

    cart.updatedAt = new Date();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carts));
    return cart;
  }

  static removeFromCart(userId: string, productId: string): Cart | null {
    const carts = this.getAllCarts();
    const cartIndex = carts.findIndex(cart => cart.userId === userId);
    
    if (cartIndex === -1) return null;

    carts[cartIndex].items = carts[cartIndex].items.filter(
      item => item.productId !== productId
    );
    carts[cartIndex].updatedAt = new Date();

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carts));
    return carts[cartIndex];
  }

  static updateCartItemQuantity(userId: string, productId: string, quantity: number): Cart | null {
    const carts = this.getAllCarts();
    const cartIndex = carts.findIndex(cart => cart.userId === userId);
    
    if (cartIndex === -1) return null;

    const itemIndex = carts[cartIndex].items.findIndex(item => item.productId === productId);
    if (itemIndex === -1) return null;

    if (quantity <= 0) {
      return this.removeFromCart(userId, productId);
    }

    carts[cartIndex].items[itemIndex].quantity = quantity;
    carts[cartIndex].updatedAt = new Date();

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carts));
    return carts[cartIndex];
  }

  static clearCart(userId: string): boolean {
    const carts = this.getAllCarts();
    const cartIndex = carts.findIndex(cart => cart.userId === userId);
    
    if (cartIndex === -1) return false;

    carts[cartIndex].items = [];
    carts[cartIndex].updatedAt = new Date();

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carts));
    return true;
  }
}