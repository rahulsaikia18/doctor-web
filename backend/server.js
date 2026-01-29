require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const { PORT } = require('./src/config/constants');

// Connect to Database
connectDB();

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});