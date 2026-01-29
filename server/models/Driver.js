const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional link if driver has login
    name: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyPhone: { type: String },
    email: { type: String, unique: true }, // Ensure email is unique for login
    password: { type: String, required: true }, // Hashed password
    avatar: { type: String },

    license: {
        number: { type: String, required: true, unique: true },
        type: { type: String }, // LMV, HMV
        expiry: { type: Date, required: true },
        documentUrl: { type: String }
    },

    identity: {
        aadhaar: { type: String },
        pan: { type: String },
        bloodGroup: { type: String }
    },

    verificationStatus: {
        type: String,
        enum: ['pending', 'verified', 'banned'],
        default: 'pending'
    },

    status: {
        type: String, // Operational status
        enum: ['active', 'on_leave', 'terminated', 'on_trip'],
        default: 'active'
    },

    // Current Assignment
    currentVehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }

}, { timestamps: true });

module.exports = mongoose.model('Driver', driverSchema);
