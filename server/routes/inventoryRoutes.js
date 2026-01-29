const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');

// @route   GET /api/inventory
// @desc    Get all inventory items
router.get('/', async (req, res) => {
    try {
        const items = await Inventory.find().sort({ name: 1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/inventory
// @desc    Add a new SKU
router.post('/', async (req, res) => {
    const { sku, name, category, price, stock, location } = req.body;

    try {
        const newItem = new Inventory({
            sku,
            name,
            category,
            price,
            stock: {
                total: stock,
                available: stock
            },
            location: {
                zone: location?.zone || 'Receiving',
                rack: location?.rack,
                bin: location?.bin
            }
        });

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/inventory/:id
// @desc    Update stock/details
router.put('/:id', async (req, res) => {
    try {
        const updatedItem = await Inventory.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(updatedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
