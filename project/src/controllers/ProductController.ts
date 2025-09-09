import { ProductModel, Product } from '../models/Product';

export class ProductController {
  static getAllProducts(): Product[] {
    return ProductModel.getAllProducts();
  }

  static getProductById(id: string): Product | null {
    return ProductModel.getProductById(id);
  }

  static getProductsByCategory(category: Product['category']): Product[] {
    return ProductModel.getProductsByCategory(category);
  }

  static getProductsInStock(): Product[] {
    return ProductModel.getProductsInStock();
  }

  static searchProducts(query: string): Product[] {
    const allProducts = ProductModel.getAllProducts();
    const lowercaseQuery = query.toLowerCase();
    
    return allProducts.filter(product =>
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.description.toLowerCase().includes(lowercaseQuery) ||
      product.category.toLowerCase().includes(lowercaseQuery)
    );
  }

  static getCategories(): Product['category'][] {
    return ['Medicines', 'Hygiene products', 'Medical equipment', 'Skin products'];
  }

  static formatPrice(price: number): string {
    return `৳${price.toFixed(2)}`;
  }

  static getStockStatus(stock: number): { status: string; color: string } {
    if (stock === 0) {
      return { status: 'Out of Stock', color: 'text-red-600' };
    } else if (stock <= 5) {
      return { status: 'Low Stock', color: 'text-orange-600' };
    } else if (stock <= 20) {
      return { status: 'Limited Stock', color: 'text-yellow-600' };
    } else {
      return { status: 'In Stock', color: 'text-green-600' };
    }
  }

  // Symptom to product mapping (expand as needed)
  static symptomToProductMap: Record<string, string[]> = {
    headache: ['Paracetamol', 'Aspirin'],
    fever: ['Paracetamol', 'Ibuprofen'],
    cough: ['Cough Syrup', 'Lozenges'],
    cold: ['Cough Syrup', 'Lozenges'],
    allergy: ['Antihistamine'],
    pain: ['Paracetamol', 'Ibuprofen', 'Aspirin'],
    stomach: ['Antacid'],
    diarrhea: ['ORS'],
    vomiting: ['ORS'],
    flu: ['Paracetamol', 'Cough Syrup'],
    // Add more mappings as needed
  };

  static searchBySymptom(symptom: string): Product[] {
    const allProducts = ProductModel.getAllProducts();
    const lowerSymptom = symptom.toLowerCase();
    const mappedNames = this.symptomToProductMap[lowerSymptom] || [];
    return allProducts.filter(product =>
      mappedNames.some(name => product.name.toLowerCase().includes(name.toLowerCase()))
    );
  }
}