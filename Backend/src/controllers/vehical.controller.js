const mongoose = require("mongoose");
const Vehicle = require("../models/vehical.model");


const pick = (body) => {
    const { number, type, capacityKg, status } = body;
    return Object.fromEntries(
        Object.entries({
            number, type, capacityKg, status
        }).filter(([, v]) => v !== undefined)
    );
};

const handleError = (err, res) => {
    if (err.code === 11000) {
        return res.json({
            success: false,
            message: "Vehicle number already exists"
        })
        if (err.name === "ValidationError") {
            return res.status(400).json({ success: false, message: err.message });
        }
        throw err;
    }
}


const createVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.create({ ...pick(req.body), companyId: req.user.companyId });
        res.status(201).json({ success: true, vehicle });
    }
    catch (err) { handleError(err, res); }
};


const listVehicles = async (req, res) => {
    const vehicles = await Vehicle.find({
        companyId: req.user.companyId,
        isActive: true
    }).sort({ createdAt: -1 });

    res.json({ success: true, vehicles });
};

const updateVehicle = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.json({
            success: false,
            message: "Invalid id"
        });
    }
    try {
        const vehicle = await Vehicle.findOneAndUpdate(
            { _id: req.params.id, companyId: req.user.companyId },   // tenant filter
            pick(req.body),
            { new: true, runValidators: true }
        );
        if (!vehicle) return res.status(404).json({
            success: false,
            message: "Vehicle not found"
        });
        res.json({
            success: true,
            vehicle
        });

    } catch (err) {
        handleError(err, res);
    }
};



const deleteVehicle = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid id" });
  }
  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId },
    { isActive: false },
    { new: true }
  );
  if (!vehicle) return res.status(404).json({ success: false, message: "Vehicle not found" });
  res.json({ success: true, message: "Vehicle removed" });
};

module.exports = { createVehicle, listVehicles, updateVehicle, deleteVehicle };