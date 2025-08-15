import mongoose from 'mongoose';
import { CONFIG } from '../config/index.js';

export async function connectDB() {
  if (!CONFIG.mongoUri) {
    throw new Error('MONGO_URI is not set');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(CONFIG.mongoUri, { autoIndex: true });
  return mongoose.connection;
}
