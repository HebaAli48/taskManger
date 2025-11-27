import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Task from "../src/models/Task.js";
import { connectDatabase } from "../src/config/database.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...\n");

    // Connect to database
    await connectDatabase();

    // Get admin credentials from environment
    const adminEmail = process.env.ADMIN_EMAIL || "admin@taskmanager.com";
    const adminName = process.env.ADMIN_NAME || "Admin User";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

    let admin, manager, user1, user2;

    // 1. Create Admin User
    console.log("1️⃣  Creating Admin user...");
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      admin = existingAdmin;
      console.log(`   ✅ Admin already exists: ${admin.email}`);
      if (admin.role !== "admin") {
        admin.role = "admin";
        await admin.save();
        console.log("   ✅ Role updated to admin");
      }
    } else {
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: "admin",
        isActive: true,
      });
      console.log(`   ✅ Admin created: ${admin.email}`);
    }

    // 2. Create Manager User
    console.log("\n2️⃣  Creating Manager user...");
    const existingManager = await User.findOne({
      email: "manager@taskmanager.com",
    });

    if (existingManager) {
      manager = existingManager;
      console.log(`   ✅ Manager already exists: ${manager.email}`);
    } else {
      manager = await User.create({
        name: "Manager User",
        email: "manager@taskmanager.com",
        password: "Manager@123456",
        role: "manager",
        isActive: true,
        createdBy: admin._id,
      });
      console.log(`   ✅ Manager created: ${manager.email}`);
    }

    // 3. Create Regular Users
    console.log("\n3️⃣  Creating Regular users...");

    const existingUser1 = await User.findOne({
      email: "user1@taskmanager.com",
    });
    if (existingUser1) {
      user1 = existingUser1;
      console.log(`   ✅ User 1 already exists: ${user1.email}`);
    } else {
      user1 = await User.create({
        name: "John Doe",
        email: "user1@taskmanager.com",
        password: "User@123456",
        role: "user",
        isActive: true,
        createdBy: manager._id,
      });
      console.log(`   ✅ User 1 created: ${user1.email}`);
    }

    const existingUser2 = await User.findOne({
      email: "user2@taskmanager.com",
    });
    if (existingUser2) {
      user2 = existingUser2;
      console.log(`   ✅ User 2 already exists: ${user2.email}`);
    } else {
      user2 = await User.create({
        name: "Jane Smith",
        email: "user2@taskmanager.com",
        password: "User@123456",
        role: "user",
        isActive: true,
        createdBy: manager._id,
      });
      console.log(`   ✅ User 2 created: ${user2.email}`);
    }

    // Summary
    console.log("\n" + "═".repeat(50));
    console.log("📊 Database Seeding Summary");
    console.log("═".repeat(50));
    console.log("\n👥 Users Created:");
    console.log("   ─────────────────────────────────────────────");
    console.log(`   Admin:    ${admin.email}`);
    console.log(`   Password: ${adminPassword}`);
    console.log("   ─────────────────────────────────────────────");
    console.log(`   Manager:  ${manager.email}`);
    console.log("   Password: Manager@123456");
    console.log("   ─────────────────────────────────────────────");
    console.log(`   User 1:   ${user1.email}`);
    console.log("   Password: User@123456");
    console.log("   ─────────────────────────────────────────────");
    console.log(`   User 2:   ${user2.email}`);
    console.log("   Password: User@123456");
    console.log("   ─────────────────────────────────────────────");

    const totalTasks = await Task.countDocuments();
    console.log(`\n📋 Total Tasks: ${totalTasks}`);

    console.log(
      "\n🔐 Important: Change all default passwords after first login!"
    );
    console.log("\n✨ Database seeding completed successfully!\n");

    // Disconnect from database
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error seeding database:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the seeding script
seedDatabase();
