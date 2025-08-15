import http from 'http';
import app from './app.js';
import { connectDB } from './db/mongoose.js';
import { CONFIG } from './config/index.js';

const server = http.createServer(app);

(async () => {
  try {
    const conn = await connectDB();
    console.log('MongoDB connected:', conn.host);
    server.listen(CONFIG.port, () => {
      console.log(`API listening on http://localhost:${CONFIG.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
