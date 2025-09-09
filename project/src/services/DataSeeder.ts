import { UserModel } from '../models/User';
import { ProductModel } from '../models/Product';

export class DataSeeder {
  static seedData(): void {
    // Check if data already exists
    if (UserModel.getAllUsers().length > 0) {
      return; // Data already seeded
    }

    // Create default admin user
    const admin = UserModel.createUser({
      email: 'admin@ipharma.com',
      password: 'admin123',
      name: 'iPharma Administrator',
      role: 'admin'
    });

    // Create sample buyer user
    UserModel.createUser({
      email: 'buyer@example.com',
      password: 'buyer123',
      name: 'John Doe',
      role: 'buyer'
    });

    // Create sample products
    const sampleProducts = [
      {
        name: 'Paracetamol 500mg',
        category: 'Medicines' as const,
        description: 'Pain relief and fever reducer. Safe and effective for adults and children over 12 years.',
        price: 25.00,
        stock: 150,
        imageUrl: 'https://images.pexels.com/photos/3786157/pexels-photo-3786157.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Hand Sanitizer 500ml',
        category: 'Hygiene products' as const,
        description: 'Alcohol-based hand sanitizer with moisturizer. Kills 99.9% of germs.',
        price: 180.00,
        stock: 75,
        imageUrl: 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Digital Thermometer',
        category: 'Medical equipment' as const,
        description: 'Fast and accurate digital thermometer with fever alarm. Battery included.',
        price: 450.00,
        stock: 30,
        imageUrl: 'https://images.pexels.com/photos/3845513/pexels-photo-3845513.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Vitamin E Face Cream',
        category: 'Skin products' as const,
        description: 'Moisturizing face cream enriched with Vitamin E for healthy, glowing skin.',
        price: 320.00,
        stock: 85,
        imageUrl: 'https://images.pexels.com/photos/3735780/pexels-photo-3735780.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Ibuprofen 400mg',
        category: 'Medicines' as const,
        description: 'Anti-inflammatory pain reliever for headaches, muscle pain, and fever.',
        price: 35.00,
        stock: 120,
        imageUrl: 'https://images.pexels.com/photos/3683051/pexels-photo-3683051.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Surgical Face Mask (Pack of 50)',
        category: 'Medical equipment' as const,
        description: 'Disposable 3-layer surgical masks for protection against dust and particles.',
        price: 250.00,
        stock: 200,
        imageUrl: 'https://images.pexels.com/photos/4031867/pexels-photo-4031867.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Antibacterial Soap',
        category: 'Hygiene products' as const,
        description: 'Gentle antibacterial soap for daily use. Suitable for all skin types.',
        price: 95.00,
        stock: 60,
        imageUrl: 'https://images.pexels.com/photos/4465619/pexels-photo-4465619.jpeg',
        createdBy: admin.id
      },
      {
        name: 'Sunscreen SPF 50+',
        category: 'Skin products' as const,
        description: 'Broad-spectrum sunscreen with SPF 50+ protection. Water-resistant formula.',
        price: 480.00,
        stock: 40,
        imageUrl: 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg',
        createdBy: admin.id
      }
    ];

    // Create all sample products
    sampleProducts.forEach(product => {
      ProductModel.createProduct(product);
    });

    console.log('Sample data seeded successfully!');
  }
}