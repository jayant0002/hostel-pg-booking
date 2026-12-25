const express = require('express');
const cors = require('cors');
const http = require('http');
const dotenv = require('dotenv');
const sequelize = require('./config/db');
require('./models/Booking');
const initializeSocket = require('./config/socket');

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = initializeSocket(server);

const corsOptions = {
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://hostel-pg-booking-nu.vercel.app',
    process.env.CLIENT_URL
  ].filter(Boolean),
  credentials: true
};

app.options('*', cors(corsOptions));
app.use(cors(corsOptions));
app.use(express.json());

// 🔹 Serve uploads (profile photos, property images)
app.use('/uploads', express.static('uploads'));

// 🔹 Sync PostgreSQL tables
sequelize.sync({ alter: true })
  .then(() => console.log('✅ PostgreSQL tables synced'))
  .catch(err => console.error('❌ Sync error:', err));

// 🔹 Main Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/property', require('./routes/property'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/review', require('./routes/review'));
app.use('/api/booking', require('./routes/booking'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/chat', require('./routes/chat'));

app.get('/', (req, res) => {
  res.send('🏠 Hostel/PG Booking API running with PostgreSQL!');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
