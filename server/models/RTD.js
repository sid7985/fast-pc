const mongoose = require('mongoose');

const rtdSchema = new mongoose.Schema({
    rtdId: { type: String, required: true, unique: true }, // RTD-2024-XXX
    shipmentId: { type: String, required: true }, // Link to original Order/Shipment

    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },

    reasonCode: {
        type: String,
        enum: [
            'CUSTOMER_NA', // Customer not available
            'ADDRESS_ISSUE', // Incorrect/incomplete address
            'REFUSED', // Refused by customer
            'FAILED_ATTEMPTS', // Max attempts reached
            'DAMAGED', // Damaged goods
            'REGULATORY', // Regulatory/Documentation issue
            'RESCHEDULED', // Customer requested reschedule
            'UNSERVICEABLE', // Address not serviceable
            'OTHER'
        ],
        required: true
    },

    description: { type: String }, // Driver notes

    proof: {
        images: [{ type: String }], // URLs to uploaded images
        signature: { type: String }
    },

    status: {
        type: String,
        enum: ['reported', 'received_at_depot', 'analyzed', 'restocked', 'rescheduled', 'discarded'],
        default: 'reported'
    },

    resolution: {
        action: { type: String }, // e.g., 'restock', 'return_to_seller'
        resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        resolvedAt: { type: Date }
    }

}, { timestamps: true });

module.exports = mongoose.model('RTD', rtdSchema);
