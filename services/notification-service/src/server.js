require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');

const PORT = process.env.PORT || 3004;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connected to notification_db successfully.');

    app.listen(PORT, () => {
      console.log(`Notification Service running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start Notification Service:', error);
    process.exit(1);
  }
}

startServer();

