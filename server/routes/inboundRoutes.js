const express = require('express');
const router = express.Router();
const InboundShipment = require('../models/InboundShipment');

// @route   GET /api/inbound
// @desc    Get all inbound shipments
router.get('/', async (req, res) => {
    try {
        const shipments = await InboundShipment.find()
            .populate('vehicleId', 'numberPlate')
            .sort({ expectedArrival: 1 });
        res.json(shipments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/inbound
// @desc    Create Inbound Shipment (ASN)
router.post('/', async (req, res) => {
    const { provider, expectedArrival, vehicleId, items, notes } = req.body;

    try {
        const newShipment = new InboundShipment({
            shipmentId: `ASN-${Date.now()}`,
            provider,
            expectedArrival,
            vehicleId,
            items, // Array of { sku, name, expectedQty }
            notes
        });

        const savedShipment = await newShipment.save();
        res.status(201).json(savedShipment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/inbound/:id/status
// @desc    Update status (e.g., Arrived, Received)
router.put('/:id/status', async (req, res) => {
    const { status } = req.body;
    try {
        const shipment = await InboundShipment.findById(req.params.id);
        if (!shipment) return res.status(404).json({ message: 'Shipment not found' });

        shipment.status = status;
        if (status === 'arrived') shipment.actualArrival = new Date();

        await shipment.save();
        res.json(shipment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
