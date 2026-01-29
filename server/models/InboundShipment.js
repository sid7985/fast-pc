const mongoose = require('mongoose');

const inboundShipmentSchema = new mongoose.Schema({
    shipmentId: {
        type: String,
        required: true,
        unique: true
    },
    provider: {
        type: String, // e.g., 'Supplier X', 'FastFare Logistics'
        required: true
    },
    status: {
        type: String,
        enum: ['expected', 'arrived', 'processing', 'received', 'cancelled'],
        default: 'expected'
    },
    expectedArrival: {
        type: Date,
        required: true
    },
    actualArrival: {
        type: Date
    },
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle'
    },
    driverName: String,
    items: [{
        sku: String,
        name: String,
        expectedQty: Number,
        receivedQty: { type: Number, default: 0 },
        status: { type: String, enum: ['pending', 'verified', 'discrepancy'], default: 'pending' }
    }],
    notes: String
}, {
    timestamps: true
});

module.exports = mongoose.model('InboundShipment', inboundShipmentSchema);
