const express = require('express');
const router = express.Router();
const RTD = require('../models/RTD');
const Trip = require('../models/Trip');
const Inventory = require('../models/Inventory');

// @route   GET /api/rtd
// @desc    Get all RTD reports
router.get('/', async (req, res) => {
    try {
        const reports = await RTD.find()
            .populate('tripId')
            .populate('driverId', 'name')
            .populate('vehicleId', 'numberPlate')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/rtd
// @desc    Report an RTD (Driver/Manager Action)
router.post('/', async (req, res) => {
    const { tripId, shipmentId, reasonCode, description } = req.body;

    try {
        const trip = await Trip.findById(tripId);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        const newRTD = new RTD({
            rtdId: `RTD-${Date.now()}`,
            shipmentId,
            tripId,
            driverId: trip.driverId,
            vehicleId: trip.vehicleId,
            reasonCode,
            description,
            status: 'reported'
        });

        const savedRTD = await newRTD.save();

        // Optionally update Trip status to 'completed_with_issues' or similar
        // trip.status = 'rtd_reported';
        // await trip.save();

        res.status(201).json(savedRTD);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/rtd/:id/resolve
// @desc    Resolve an RTD case (e.g., Restock Inventory)
router.put('/:id/resolve', async (req, res) => {
    const { action, resolutionNote, skuToRestock } = req.body;

    try {
        const rtd = await RTD.findById(req.params.id);
        if (!rtd) return res.status(404).json({ message: 'RTD Report not found' });

        rtd.status = 'resolved';
        rtd.resolution = {
            action,
            resolvedAt: new Date(),
            // resolvedBy: req.user.id // If auth was enabled
        };

        if (action === 'restock' && skuToRestock) {
            // Find inventory item by SKU or just use ID if passed
            // For simplicity assuming skuToRestock is the Inventory _id
            await Inventory.findByIdAndUpdate(skuToRestock, {
                $inc: { "stock.available": 1, "stock.total": 1 }
            });
        }

        await rtd.save();
        res.json(rtd);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
