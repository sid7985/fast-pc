const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

// @route   GET /api/trips
// @desc    Get all trips (optionally filter by status)
router.get('/', async (req, res) => {
    const { status } = req.query;
    const filter = status ? { status } : {};

    try {
        const trips = await Trip.find(filter)
            .populate('vehicleId', 'numberPlate type')
            .populate('driverId', 'name phone')
            .sort({ createdAt: -1 });
        res.json(trips);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/trips
// @desc    Create a new trip (Assign Driver to Vehicle)
router.post('/', async (req, res) => {
    const { vehicleId, driverId, origin, destination, estimatedDistance } = req.body;

    try {
        // 1. Check if vehicle or driver is already on an active trip
        const activeTrip = await Trip.findOne({
            $or: [{ vehicleId }, { driverId }],
            status: { $in: ['scheduled', 'loading', 'in_transit'] }
        });

        if (activeTrip) {
            return res.status(400).json({ message: 'Vehicle or Driver is already assigned to an active trip.' });
        }

        // 2. Create Trip
        const newTrip = new Trip({
            tripId: `TRP-${Date.now()}`, // Simple ID generation
            vehicleId,
            driverId,
            route: {
                origin,
                destination,
                estimatedDistance
            },
            status: 'scheduled',
            startTime: new Date()
        });

        const savedTrip = await newTrip.save();

        // 3. Update Vehicle and Driver Status
        await Vehicle.findByIdAndUpdate(vehicleId, {
            status: 'active',
            // In a real app, we'd store currentTripId here for quick lookup
        });

        await Driver.findByIdAndUpdate(driverId, {
            status: 'on_trip',
            currentVehicleId: vehicleId
        });

        res.status(201).json(savedTrip);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/trips/:id/status
// @desc    Update trip status (e.g., Arrived, Completed)
router.put('/:id/status', async (req, res) => {
    const { status, location } = req.body;

    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        trip.status = status;
        if (status === 'completed') {
            trip.endTime = new Date();

            // Free up resources
            await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: 'active' }); // Or 'available'
            await Driver.findByIdAndUpdate(trip.driverId, { status: 'active', currentVehicleId: null });
        }

        if (location) {
            trip.logs.push({
                status: status,
                location: location,
                note: `Status updated to ${status}`
            });
        }

        await trip.save();
        res.json(trip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
