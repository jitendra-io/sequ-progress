require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connected to auth_db successfully.');

    app.listen(PORT, () => {
      console.log(`Auth Service running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start Auth Service:', error);
    process.exit(1);
  }
}

startServer();