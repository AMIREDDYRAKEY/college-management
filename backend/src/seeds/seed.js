import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  try {
    await connectDatabase();
    const result = await seedDatabase({ reset: process.argv.includes('--reset') });
    console.log(result);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
