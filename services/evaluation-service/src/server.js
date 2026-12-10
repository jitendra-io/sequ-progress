require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');

const PORT = process.env.PORT || 3003;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connected to evaluation_db successfully.');

    app.listen(PORT, () => {
      console.log(`Evaluation Service running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start Evaluation Service:', error);
    process.exit(1);
  }
}

startServer();

