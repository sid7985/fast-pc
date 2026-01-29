const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const bcrypt = require('bcryptjs');

// @route   GET /api/drivers
// @desc    Get all drivers
router.get('/', async (req, res) => {
    try {
        const drivers = await Driver.find().sort({ createdAt: -1 });
        res.json(drivers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/drivers
// @desc    Add a new driver
router.post('/', async (req, res) => {
    const { name, phone, email, password, licenseNumber, licenseExpiry, aadhaar, address } = req.body;

    try {
        // Hash password if provided, else use default 'driver123' for now
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password || 'driver123', salt);

        const newDriver = new Driver({
            name,
            phone,
            email,
            password: hashedPassword,
            license: {
                number: licenseNumber,
                expiry: licenseExpiry
            },
            identity: {
                aadhaar
            },
            address: {
                full: address
            }
        });

        const savedDriver = await newDriver.save();
        res.status(201).json(savedDriver);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/drivers/:id
// @desc    Update a driver
router.put('/:id', async (req, res) => {
    try {
        const { name, phone, email, licenseNumber, licenseExpiry, aadhaar, address, status } = req.body;

        const updateData = {
            name,
            phone,
            email,
            status,
            'license.number': licenseNumber,
            'license.expiry': licenseExpiry,
            'identity.aadhaar': aadhaar,
            'address.full': address
        };

        const updatedDriver = await Driver.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );
        res.json(updatedDriver);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   DELETE /api/drivers/:id
// @desc    Delete a driver
router.delete('/:id', async (req, res) => {
    try {
        await Driver.findByIdAndDelete(req.params.id);
        res.json({ message: 'Driver deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
