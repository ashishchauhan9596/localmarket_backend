import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Create a dummy vendor/admin user
  let adminUser = await prisma.user.findUnique({ where: { email: 'admin@localmart.com' } });
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        name: 'LocalMart Admin',
        email: 'admin@localmart.com',
        phone: '1234567890',
        passwordHash: 'dummyhash',
        role: 'ADMIN',
      },
    });
  }

  let vendorUser = await prisma.user.findUnique({ where: { email: 'vendor@localmart.com' } });
  if (!vendorUser) {
    vendorUser = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        name: 'Rajesh Kumar',
        email: 'vendor@localmart.com',
        phone: '9876543210',
        passwordHash: 'dummyhash',
        role: 'VENDOR',
      },
    });
  }

  // 2. Create Categories (We skip icon here unless we add it to schema, wait, we didn't add icon to schema!)
  // Our schema for Shop doesn't have a formal Category relation, it just uses a String for category!
  // And Product also just uses String for category. We don't strictly have a Category table in our Prisma schema.

  // 3. Create a Shop
  const shop = await prisma.shop.create({
    data: {
      id: crypto.randomUUID(),
      ownerId: vendorUser.id,
      name: 'Fresh Farm Market',
      category: 'Vegetables',
      location: 'Sector 15, Noida',
      address: 'Shop No. 23, Main Market, Sector 15, Noida - 201301',
      phone: '9876543210',
      description: 'Fresh vegetables and fruits directly from farms. Best quality at lowest prices.',
      isOpen: true,
      openTime: '7:00 AM',
      closeTime: '9:00 PM',
      bannerImage: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&h=300&fit=crop'
    }
  });

  // 4. Create Products
  await prisma.product.createMany({
    data: [
      {
        id: crypto.randomUUID(),
        shopId: shop.id,
        name: 'Fresh Tomatoes',
        category: 'Vegetables',
        price: 40,
        unit: 'kg',
        stock: 50,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=300&h=300&fit=crop',
        description: 'Fresh red tomatoes from local farms. Rich in vitamins and minerals.'
      },
      {
        id: crypto.randomUUID(),
        shopId: shop.id,
        name: 'Alphonso Mangoes',
        category: 'Fruits',
        price: 350,
        unit: 'dozen',
        stock: 20,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=300&h=300&fit=crop',
        description: 'Premium Alphonso mangoes from Ratnagiri. Sweet and juicy.'
      }
    ]
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
