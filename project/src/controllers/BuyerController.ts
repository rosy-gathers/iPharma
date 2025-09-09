import { CartModel, Cart, CartItem } from '../models/Cart';
import { ProductModel, Product } from '../models/Product';
import { AuthController } from './AuthController';

export class BuyerController {
  static async addToCart(productId: string, quantity: number = 1): Promise<{ success: boolean; cart?: Cart; message: string }> {
    try {
      // Check buyer authorization
      if (!AuthController.isBuyer()) {
        return { success: false, message: 'Unauthorized: Buyer access required' };
      }

      const currentUser = AuthController.getCurrentUser();
      if (!currentUser) {
        return { success: false, message: 'User not authenticated' };
      }

      // Validate quantity
      if (quantity <= 0) {
        return { success: false, message: 'Quantity must be positive' };
      }

      // Check if product exists and has sufficient stock
      const product = ProductModel.getProductById(productId);
      if (!product) {
        return { success: false, message: 'Product not found' };
      }

      if (product.stock < quantity) {
        return { success: false, message: `Only ${product.stock} items available in stock` };
      }

      const cart = CartModel.addToCart(currentUser.id, productId, quantity);

      if (!cart) {
        return { success: false, message: 'Failed to add item to cart' };
      }

      return { 
        success: true, 
        cart, 
        message: 'Item added to cart successfully' 
      };
    } catch {
      return { success: false, message: 'An error occurred while adding item to cart' };
    }
  }

  static async removeFromCart(productId: string): Promise<{ success: boolean; cart?: Cart; message: string }> {
    try {
      // Check buyer authorization
      if (!AuthController.isBuyer()) {
        return { success: false, message: 'Unauthorized: Buyer access required' };
      }

      const currentUser = AuthController.getCurrentUser();
      if (!currentUser) {
        return { success: false, message: 'User not authenticated' };
      }

      const cart = CartModel.removeFromCart(currentUser.id, productId);

      if (!cart) {
        return { success: false, message: 'Item not found in cart' };
      }

      return { 
        success: true, 
        cart, 
        message: 'Item removed from cart successfully' 
      };
    } catch {
      return { success: false, message: 'An error occurred while removing item from cart' };
    }
  }

  static async updateCartItemQuantity(productId: string, quantity: number): Promise<{ success: boolean; cart?: Cart; message: string }> {
    try {
      // Check buyer authorization
      if (!AuthController.isBuyer()) {
        return { success: false, message: 'Unauthorized: Buyer access required' };
      }

      const currentUser = AuthController.getCurrentUser();
      if (!currentUser) {
        return { success: false, message: 'User not authenticated' };
      }

      // Validate quantity
      if (quantity < 0) {
        return { success: false, message: 'Quantity cannot be negative' };
      }

      // Check stock availability
      if (quantity > 0) {
        const product = ProductModel.getProductById(productId);
        if (!product) {
          return { success: false, message: 'Product not found' };
        }

        if (product.stock < quantity) {
          return { success: false, message: `Only ${product.stock} items available in stock` };
        }
      }

      const cart = CartModel.updateCartItemQuantity(currentUser.id, productId, quantity);

      if (!cart) {
        return { success: false, message: 'Failed to update cart' };
      }

      return { 
        success: true, 
        cart, 
        message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully' 
      };
    } catch {
      return { success: false, message: 'An error occurred while updating cart' };
    }
  }

  static async checkout(): Promise<{ success: boolean; message: string; orderTotal?: number }> {
    try {
      // Check buyer authorization
      if (!AuthController.isBuyer()) {
        return { success: false, message: 'Unauthorized: Buyer access required' };
      }

      const currentUser = AuthController.getCurrentUser();
      if (!currentUser) {
        return { success: false, message: 'User not authenticated' };
      }

      const cart = CartModel.getCartByUserId(currentUser.id);
      if (!cart || cart.items.length === 0) {
        return { success: false, message: 'Cart is empty' };
      }

      let orderTotal = 0;
      const invalidItems: string[] = [];

      // Validate all items and calculate total
      for (const item of cart.items) {
        const product = ProductModel.getProductById(item.productId);
        if (!product) {
          invalidItems.push(`Product ID ${item.productId} not found`);
          continue;
        }

        if (product.stock < item.quantity) {
          invalidItems.push(`${product.name}: Only ${product.stock} available, but ${item.quantity} requested`);
          continue;
        }

        orderTotal += product.price * item.quantity;
      }

      // If there are invalid items, return error
      if (invalidItems.length > 0) {
        return { 
          success: false, 
          message: `Checkout failed: ${invalidItems.join(', ')}` 
        };
      }

      // Process the order - update stock for each item
      for (const item of cart.items) {
        const stockUpdated = ProductModel.updateStock(item.productId, item.quantity);
        if (!stockUpdated) {
          return { 
            success: false, 
            message: 'Checkout failed due to concurrent stock update. Please try again.' 
          };
        }
      }

      // Clear the cart after successful checkout
      CartModel.clearCart(currentUser.id);

      return { 
        success: true, 
        message: 'Checkout successful! Your order has been processed.', 
        orderTotal 
      };
    } catch {
      return { success: false, message: 'An error occurred during checkout' };
    }
  }

  static getCart(): Cart | null {
    const currentUser = AuthController.getCurrentUser();
    if (!currentUser) return null;
    return CartModel.getCartByUserId(currentUser.id);
  }

  static getCartWithProducts(): { cart: Cart; products: Array<{ product: Product; cartItem: CartItem }> } | null {
    const cart = this.getCart();
    if (!cart) return null;

    const mapped = cart.items
      .map(item => {
        const product = ProductModel.getProductById(item.productId);
        if (!product) return null;
        return { cartItem: item, product };
      })
      .filter((v): v is { cartItem: CartItem; product: Product } => v !== null);

    return { cart, products: mapped };
  }
}