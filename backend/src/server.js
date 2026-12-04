const app = require('./app');
const { testConnection } = require('./config/db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

async function start() {
  const connected = await testConnection();
  if (!connected) {
    console.error('⚠️  Continuing without verified DB connection. Fix your .env credentials.');
  }
  app.listen(PORT, () => {
    console.log(`🚀  Server running on http://localhost:${PORT}`);
  });
}

start();
