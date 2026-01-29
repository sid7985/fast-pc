require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const vehicleRoutes = require('./routes/vehicleRoutes');
const driverRoutes = require('./routes/driverRoutes');
const tripRoutes = require('./routes/tripRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const rtdRoutes = require('./routes/rtdRoutes');
const statsRoutes = require('./routes/statsRoutes');
const reportRoutes = require('./routes/reportRoutes');
const inboundRoutes = require('./routes/inboundRoutes');
const authRoutes = require('./routes/authRoutes');
const driverAuthRoutes = require('./routes/driverAuthRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI || "mongodb+srv://admin:admin123@cluster0.mongodb.net/fastfare?retryWrites=true&w=majority";
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        // Do not exit process in Electron, just log
    }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/driver-auth', driverAuthRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/rtd', rtdRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/inbound', inboundRoutes);

app.get('/', (req, res) => {
    res.send('FastFare WMS API is running...');
});

const startServer = () => {
    // Connect to DB (Non-blocking)
    connectDB();

    // Start Listener Immediately
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

const run = () => {
    startServer();
};

// If run directly (node server/index.js), start immediately
if (require.main === module) {
    startServer();
}

module.exports = { startServer, run, app };
