const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
    tripId: { type: String, required: true, unique: true }, // Auto-generated ID (e.g., TRP-2024-001)

    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true },

    route: {
        origin: { type: String, required: true },
        destination: { type: String, required: true },
        stops: [{ type: String }],
        estimatedDistance: { type: Number }, // km
        estimatedTime: { type: Number } // minutes
    },

    manifest: {
        shipmentIds: [{ type: String }], // Link to Shipments/Orders
        totalWeight: { type: Number }
    },

    status: {
        type: String,
        enum: ['scheduled', 'loading', 'in_transit', 'unloading', 'completed', 'cancelled', 'rtd'],
        default: 'scheduled'
    },

    startTime: { type: Date },
    endTime: { type: Date },

    logs: [{
        status: String,
        timestamp: { type: Date, default: Date.now },
        location: { lat: Number, lng: Number },
        note: String
    }]

}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);
