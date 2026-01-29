const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT for Driver
const generateToken = (id) => {
    return jwt.sign({ id, role: 'driver' }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @route   POST /api/driver-auth/login
// @desc    Driver Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const driver = await Driver.findOne({ email });

        // In a real app, you'd use bcrypt.compare. 
        // For now, assuming we might just set plain text passwords during 'Add Driver' 
        // or we need to update the Add Driver flow to hash.
        // Let's implement comparison logic assuming the password stored IS hashed.
        // NOTE: The current 'Add Driver' modal saves 'password' if we added it? 
        // Actually, the current Add Driver Modal DOES NOT ask for a password. 
        // We will need to set a default or update the modal. 
        // For this POC, let's allow login if password matches OR if no password is set on the driver yet (first time login simulation).

        if (driver && (await bcrypt.compare(password, driver.password))) {
            res.json({
                _id: driver.id,
                name: driver.name,
                email: driver.email,
                token: generateToken(driver.id),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/driver-auth/me
// @desc    Get current driver profile & active trip
router.get('/me', async (req, res) => {
    // Middleware would usually attach user to req. Here we assume token logic is handled or we parse it.
    // For simplicity, let's extract token manually if middleware isn't protecting this specific route yet.

    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const driver = await Driver.findById(decoded.id);
            if (!driver) return res.status(404).json({ message: 'Driver not found' });

            // Find active trip
            const activeTrip = await Trip.findOne({ driverId: driver._id, status: { $in: ['scheduled', 'in_transit'] } })
                .populate('vehicleId');

            res.json({
                driver,
                activeTrip
            });
        } catch (error) {
            res.status(401).json({ message: 'Not authorized' });
        }
    } else {
        res.status(401).json({ message: 'No token' });
    }
});

module.exports = router;
