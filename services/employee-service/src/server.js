require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');

const PORT = process.env.PORT || 3002;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connected to employee_db successfully.');

    app.listen(PORT, () => {
      console.log(`Employee Service running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start Employee Service:', error);
    process.exit(1);
  }
}

startServer();

