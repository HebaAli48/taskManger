import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';
import { connectDatabase } from '../src/config/database.js';

dotenv.config();

const testSeed = async () => {
  try {
    console.log('🧪 Testing database seed...\n');

    await connectDatabase();

    // Count users
    const userCount = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const managerCount = await User.countDocuments({ role: 'manager' });
    const regularUserCount = await User.countDocuments({ role: 'user' });

    // Count tasks
    const taskCount = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'pending' });
    const inProgressTasks = await Task.countDocuments({ status: 'in-progress' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });

    // Display results
    console.log('📊 Database Statistics');
    console.log('═'.repeat(50));
    console.log('\n👥 Users:');
    console.log(`   Total Users:     ${userCount}`);
    console.log(`   Admins:          ${adminCount}`);
    console.log(`   Managers:        ${managerCount}`);
    console.log(`   Regular Users:   ${regularUserCount}`);

    console.log('\n📋 Tasks:');
    console.log(`   Total Tasks:     ${taskCount}`);
    console.log(`   Pending:         ${pendingTasks}`);
    console.log(`   In Progress:     ${inProgressTasks}`);
    console.log(`   Completed:       ${completedTasks}`);

    // List admin users
    console.log('\n🔑 Admin Users:');
    const admins = await User.find({ role: 'admin' }).select('name email');
    if (admins.length === 0) {
      console.log('   ⚠️  No admin users found!');
      console.log('   Run: npm run seed:admin');
    } else {
      admins.forEach(admin => {
        console.log(`   ✓ ${admin.name} (${admin.email})`);
      });
    }

    // Check for sample tasks
    console.log('\n📝 Sample Tasks:');
    const tasks = await Task.find().limit(3).select('title status assignedTo').populate('assignedTo', 'name email');
    if (tasks.length === 0) {
      console.log('   ⚠️  No tasks found!');
      console.log('   Run: npm run seed:all');
    } else {
      tasks.forEach(task => {
        console.log(`   • ${task.title} (${task.status}) - Assigned to: ${task.assignedTo?.name || 'Unknown'}`);
      });
      if (taskCount > 3) {
        console.log(`   ... and ${taskCount - 3} more`);
      }
    }

    console.log('\n' + '═'.repeat(50));

    // Recommendations
    console.log('\n💡 Recommendations:');
    if (adminCount === 0) {
      console.log('   ⚠️  No admin user! Run: npm run seed:admin');
    } else {
      console.log('   ✓ Admin user exists');
    }

    if (userCount < 3) {
      console.log('   ℹ️  Few users. Consider running: npm run seed:all');
    } else {
      console.log('   ✓ Multiple users exist');
    }

    if (taskCount === 0) {
      console.log('   ℹ️  No tasks. Consider running: npm run seed:all');
    } else {
      console.log('   ✓ Tasks exist');
    }

    console.log('\n✅ Test completed!\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing seed:', error.message);
    process.exit(1);
  }
};

testSeed();
