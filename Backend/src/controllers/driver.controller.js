const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/user.model");

const createDriver = async (req, res) => {
    const { name, email, password, phone, licenseNumber } = req.body;

    if (!name || !email || !password || !phone) {
        return res.status(400).json({ success: false, message: "Name, email, password and phone are required" });
    }
    if (password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (await User.findOne({ email })) {
        return res.status(409).json({ success: false, message: "Email already exists" });
    }

    const driver = await User.create({
        name, email, phone, licenseNumber,
        password: await bcrypt.hash(password, 10),
        role: "driver",
        companyId: req.user.companyId,   // from the logged-in owner, never from the body
    });

    res.status(201).json({
        success: true,
        driver: { id: driver._id, name: driver.name, email: driver.email, phone: driver.phone, licenseNumber: driver.licenseNumber },
    });
};

const listDrivers = async (req, res) => {
    const drivers = await User.find({ role: "driver", companyId: req.user.companyId })
        .select("name email phone licenseNumber isActive createdAt")
        .sort({ createdAt: -1 });
    res.json({ success: true, drivers });
};

const updateDriver = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid id" });
    }
    const { name, phone, licenseNumber, isActive } = req.body;
    const updates = Object.fromEntries(
        Object.entries({ name, phone, licenseNumber, isActive }).filter(([, v]) => v !== undefined)
    );

    const driver = await User.findOneAndUpdate(
        { _id: req.params.id, role: "driver", companyId: req.user.companyId },
        updates,
        { new: true, runValidators: true }
    ).select("name email phone licenseNumber isActive");

    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    res.json({ success: true, driver });
};

module.exports = { createDriver, listDrivers, updateDriver };