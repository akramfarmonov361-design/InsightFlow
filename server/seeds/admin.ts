import bcrypt from 'bcryptjs';
import { db } from '../db';
import { users } from '@shared/schema';

async function seedAdmin() {
  try {
    console.log('Creating admin user...');
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const adminUser = await db.insert(users).values({
      fullName: 'Admin User',
      phone: '+998901111111',
      email: 'admin@chatbot.uz',
      password: hashedPassword,
      isAdmin: true,
      subscriptionType: 'annual',
      language: 'uz',
      isActive: true,
    }).returning();

    console.log('Admin user created:', adminUser[0]);

    // Create a demo user as well
    const demoUserPassword = await bcrypt.hash('user123', 10);
    
    const demoUser = await db.insert(users).values({
      fullName: 'Demo User',
      phone: '+998902222222',
      email: 'user@chatbot.uz',
      password: demoUserPassword,
      isAdmin: false,
      subscriptionType: 'trial',
      language: 'uz',
      isActive: true,
    }).returning();

    console.log('Demo user created:', demoUser[0]);
    console.log('Seeding completed successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
