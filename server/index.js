require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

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
const { router: trackingRoutes, setIo } = require('./routes/trackingRoutes');
const { locationSocket } = require('./socket/location.socket');

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Socket.io setup with CORS for mobile/web clients
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow all origins for development
        methods: ["GET", "POST"]
    }
});

// Pass io to tracking routes for broadcasting
setIo(io);

// Initialize socket handlers
locationSocket(io);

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
app.use('/api/tracking', trackingRoutes);

app.get('/', (req, res) => {
    res.send('FastFare WMS API is running... (Socket.io enabled)');
});

const startServer = () => {
    // Connect to DB (Non-blocking)
    connectDB();

    // Start HTTP Server with Socket.io
    httpServer.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Socket.io enabled for real-time tracking`);
    });
};

const run = () => {
    startServer();
};

// If run directly (node server/index.js), start immediately
if (require.main === module) {
    startServer();
}

module.exports = { startServer, run, app, io };
