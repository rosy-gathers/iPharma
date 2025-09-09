export interface Product {
  id: string;
  name: string;
  category: 'Medicines' | 'Hygiene products' | 'Medical equipment' | 'Skin products';
  description: string;
  price: number; // in BDT
  stock: number;
  imageUrl: string;
  createdBy: string; // Admin ID
  createdAt: Date;
  updatedAt: Date;
}

export class ProductModel {
  private static readonly STORAGE_KEY = 'ipharma_products';

  static getAllProducts(): Product[] {
    const products = localStorage.getItem(this.STORAGE_KEY);
    return products ? JSON.parse(products) : [];
  }

  static getProductById(id: string): Product | null {
    const products = this.getAllProducts();
    return products.find(product => product.id === id) || null;
  }

  static getProductsByCategory(category: Product['category']): Product[] {
    const products = this.getAllProducts();
    return products.filter(product => product.category === category);
  }

  static getProductsInStock(): Product[] {
    const products = this.getAllProducts();
    return products.filter(product => product.stock > 0);
  }

  static createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const products = this.getAllProducts();
    const newProduct: Product = {
      ...productData,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    products.push(newProduct);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
    return newProduct;
  }

  static updateProduct(id: string, updates: Partial<Product>): Product | null {
    const products = this.getAllProducts();
    const index = products.findIndex(product => product.id === id);
    if (index === -1) return null;

    products[index] = { 
      ...products[index], 
      ...updates, 
      updatedAt: new Date() 
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
    return products[index];
  }

  static deleteProduct(id: string): boolean {
    const products = this.getAllProducts();
    const filteredProducts = products.filter(product => product.id !== id);
    if (filteredProducts.length === products.length) return false;

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredProducts));
    return true;
  }

  static updateStock(id: string, quantity: number): boolean {
    const product = this.getProductById(id);
    if (!product) return false;

    const newStock = product.stock - quantity;
    if (newStock < 0) return false;

    this.updateProduct(id, { stock: newStock });
    return true;
  }

  static validateStock(id: string, quantity: number): boolean {
    const product = this.getProductById(id);
    if (!product) return false;
    return product.stock >= quantity;
  }
}