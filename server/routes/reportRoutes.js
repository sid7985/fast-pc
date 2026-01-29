const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Trip = require('../models/Trip');
const Inventory = require('../models/Inventory');
const RTD = require('../models/RTD');

// @route   GET /api/reports/summary
// @desc    Get data for charts
router.get('/summary', async (req, res) => {
    try {
        // 1. Inventory Value Distribution (by Category)
        const inventoryStats = await Inventory.aggregate([
            {
                $group: {
                    _id: '$category',
                    value: { $sum: { $multiply: ['$price', '$stock.total'] } },
                    count: { $sum: 1 }
                }
            }
        ]);

        // 2. Trip Status Distribution
        const tripStats = await Trip.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // 3. Vehicles by Type
        const vehicleStats = await Vehicle.aggregate([
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            inventoryByCategory: inventoryStats.map(i => ({ name: i._id, value: i.value, count: i.count })),
            tripsByStatus: tripStats.map(t => ({ name: t._id, value: t.count })),
            vehiclesByType: vehicleStats.map(v => ({ name: v._id, value: v.count }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
