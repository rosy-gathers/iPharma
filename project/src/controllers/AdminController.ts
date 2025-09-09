import { ProductModel, Product } from '../models/Product';
import { AuthController } from './AuthController';

export class AdminController {
  static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>): Promise<{ success: boolean; product?: Product; message: string }> {
    try {
      // Check admin authorization
      if (!AuthController.isAdmin()) {
        return { success: false, message: 'Unauthorized: Admin access required' };
      }

      const currentUser = AuthController.getCurrentUser();
      if (!currentUser) {
        return { success: false, message: 'User not authenticated' };
      }

      // Validate required fields
      if (!productData.name || !productData.description || !productData.category) {
        return { success: false, message: 'All fields are required' };
      }

      // Validate price
      if (!productData.price || productData.price <= 0) {
        return { success: false, message: 'Price must be a positive number' };
      }

      // Validate stock
      if (productData.stock < 0) {
        return { success: false, message: 'Stock cannot be negative' };
      }

      // Validate category
      const validCategories: Product['category'][] = [
        'Medicines', 
        'Hygiene products', 
        'Medical equipment', 
        'Skin products'
      ];
      
      if (!validCategories.includes(productData.category)) {
        return { success: false, message: 'Invalid product category' };
      }

      const newProduct = ProductModel.createProduct({
        ...productData,
        createdBy: currentUser.id
      });

      return { 
        success: true, 
        product: newProduct, 
        message: 'Product created successfully' 
      };
    } catch (error) {
      return { success: false, message: 'An error occurred while creating the product' };
    }
  }

  static async updateProduct(id: string, updates: Partial<Product>): Promise<{ success: boolean; product?: Product; message: string }> {
    try {
      // Check admin authorization
      if (!AuthController.isAdmin()) {
        return { success: false, message: 'Unauthorized: Admin access required' };
      }

      // Validate price if provided
      if (updates.price !== undefined && updates.price <= 0) {
        return { success: false, message: 'Price must be a positive number' };
      }

      // Validate stock if provided
      if (updates.stock !== undefined && updates.stock < 0) {
        return { success: false, message: 'Stock cannot be negative' };
      }

      const updatedProduct = ProductModel.updateProduct(id, updates);

      if (!updatedProduct) {
        return { success: false, message: 'Product not found' };
      }

      return { 
        success: true, 
        product: updatedProduct, 
        message: 'Product updated successfully' 
      };
    } catch (error) {
      return { success: false, message: 'An error occurred while updating the product' };
    }
  }

  static async deleteProduct(id: string): Promise<{ success: boolean; message: string }> {
    try {
      // Check admin authorization
      if (!AuthController.isAdmin()) {
        return { success: false, message: 'Unauthorized: Admin access required' };
      }

      const deleted = ProductModel.deleteProduct(id);

      if (!deleted) {
        return { success: false, message: 'Product not found' };
      }

      return { 
        success: true, 
        message: 'Product deleted successfully' 
      };
    } catch (error) {
      return { success: false, message: 'An error occurred while deleting the product' };
    }
  }

  static getAllProducts(): Product[] {
    return ProductModel.getAllProducts();
  }

  static getProductById(id: string): Product | null {
    return ProductModel.getProductById(id);
  }

  static getLowStockProducts(threshold: number = 10): Product[] {
    return ProductModel.getAllProducts().filter(product => product.stock <= threshold);
  }
}