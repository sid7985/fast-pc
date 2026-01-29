const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Inventory = require('../models/Inventory');
const RTD = require('../models/RTD');
const Trip = require('../models/Trip');

// @route   GET /api/stats
// @desc    Get dashboard aggregate statistics
router.get('/', async (req, res) => {
    try {
        const [
            totalVehicles,
            activeVehicles,
            totalDrivers,
            lowStockItems,
            pendingRTD,
            activeTrips
        ] = await Promise.all([
            Vehicle.countDocuments(),
            Vehicle.countDocuments({ status: 'active' }),
            Driver.countDocuments(),
            Inventory.countDocuments({ "stock.available": { $lt: 10 } }),
            RTD.countDocuments({ status: 'reported' }),
            Trip.countDocuments({ status: { $in: ['scheduled', 'in_transit'] } })
        ]);

        res.json({
            fleet: {
                total: totalVehicles,
                active: activeVehicles,
                utilization: totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0
            },
            inventory: {
                lowStock: lowStockItems
            },
            operations: {
                pendingReturns: pendingRTD,
                activeTrips: activeTrips
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
