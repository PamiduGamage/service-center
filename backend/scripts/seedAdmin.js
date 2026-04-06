import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI is not set in .env');
  process.exit(1);
}

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@vehicleservice.local';
    const adminPhone = process.env.SEED_ADMIN_PHONE || '9999999999';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log(`Admin user already exists: ${adminEmail}`);
      process.exit(0);
    }

    const admin = await User.create({
      firstName: 'System',
      lastName: 'Admin',
      email: adminEmail,
      phone: adminPhone,
      password: adminPassword,
      role: 'ADMIN',
      isActive: true,
    });

    console.log('Admin user created successfully:');
    console.log(`  email: ${adminEmail}`);
    console.log(`  password: ${adminPassword}`);
    console.log('Please change the password after first login.');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message || err);
    process.exit(1);
  }
};

seed();
