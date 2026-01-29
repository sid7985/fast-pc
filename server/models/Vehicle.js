const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    numberPlate: { type: String, required: true, unique: true },
    chassisNumber: { type: String, required: true, unique: true },
    engineNumber: { type: String },
    type: {
        type: String,
        enum: ['truck', 'van', 'bike', 'tempo', 'scooter'],
        required: true
    },
    capacity: {
        weight: { type: Number }, // in kg
        volume: { type: Number } // in cubic meters
    },
    documents: {
        rc: { url: String, expiry: Date },
        insurance: { url: String, expiry: Date },
        puc: { url: String, expiry: Date },
        fitness: { url: String, expiry: Date }
    },
    status: {
        type: String,
        enum: ['active', 'maintenance', 'retired'],
        default: 'active'
    },
    gpsTrackerId: { type: String },
    currentLocation: {
        lat: { type: Number },
        lng: { type: Number },
        lastUpdated: { type: Date }
    }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
