import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import { connectDatabase } from '../src/config/database.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    console.log('🌱 Starting admin user seeding...\n');

    // Connect to database
    await connectDatabase();

    // Get admin credentials from environment
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@taskmanager.com';
    const adminName = process.env.ADMIN_NAME || 'Admin User';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log(`⚠️  Admin user already exists with email: ${adminEmail}`);
      console.log('   Skipping admin creation.\n');

      if (existingAdmin.role !== 'admin') {
        console.log('   Updating user role to admin...');
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('✅ User role updated to admin\n');
      }
    } else {
      // Create new admin user
      const adminUser = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isActive: true
      });

      console.log('✅ Admin user created successfully!\n');
      console.log('📋 Admin Details:');
      console.log('   ─────────────────────────────');
      console.log(`   Name:     ${adminUser.name}`);
      console.log(`   Email:    ${adminUser.email}`);
      console.log(`   Password: ${adminPassword}`);
      console.log(`   Role:     ${adminUser.role}`);
      console.log('   ─────────────────────────────\n');
      console.log('🔐 Please change the password after first login!\n');
    }

    // Disconnect from database
    await mongoose.connection.close();
    console.log('✨ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
    process.exit(1);
  }
};

// Run the seeding script
seedAdmin();
