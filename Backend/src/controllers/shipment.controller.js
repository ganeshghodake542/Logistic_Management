const crypto = require("crypto");
const mongoose = require("mongoose");
const Shipment = require("../models/shipment.model");
const Company = require("../models/company.model");
const { calculatePrice } = require("../utils/pricing");

const addressFields = ["contactName", "contactPhone", "address", "city", "pincode"];
const clean = (v) => (typeof v === "string" ? v.trim() : v);
const generateTrackingId = () => `QL-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

// validate + whitelist the booking body
const validate = (body) => {
    const { pickup, drop, parcel, serviceType = "standard" } = body;

    for (const [label, a] of [["Pickup", pickup], ["Drop", drop]]) {
        if (!a || addressFields.some((f) => !clean(a[f]))) {
            return { error: `${label} details are incomplete` };
        }
    }
    const weightKg = Number(parcel?.weightKg);
    if (!clean(parcel?.description) || !(weightKg >= 0.1 && weightKg <= 1000)) {
        return { error: "Parcel description and a weight between 0.1 and 1000 kg are required" };
    }
    if (!["standard", "express"].includes(serviceType)) {
        return { error: "Invalid service type" };
    }

    const pick = (a) => Object.fromEntries(addressFields.map((f) => [f, clean(a[f])]));
    return {
        data: {
            pickup: pick(pickup),
            drop: pick(drop),
            parcel: { description: clean(parcel.description), weightKg },
            serviceType,
        },
    };
};

// price preview (nothing saved)
const getQuote = (req, res) => {
    const { pickupCity, dropCity, weightKg, serviceType = "standard" } = req.body;
    const w = Number(weightKg);
    if (!pickupCity || !dropCity || !(w >= 0.1 && w <= 1000)) {
        return res.status(400).json({ success: false, message: "Cities and a valid weight are required" });
    }
    res.json({ success: true, price: calculatePrice({ pickupCity, dropCity, weightKg: w, serviceType }) });
};

const createShipment = async (req, res) => {
    const { companyId } = req.body;

    if (!mongoose.isValidObjectId(companyId)) {
        return res.status(400).json({ success: false, message: "Please choose a company" });
    }
    const company = await Company.findOne({ _id: companyId, status: "approved" });
    if (!company) {
        return res.status(400).json({ success: false, message: "Selected company is not available" });
    }

    const { error, data } = validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error });

    const price = calculatePrice({
        pickupCity: data.pickup.city,
        dropCity: data.drop.city,
        weightKg: data.parcel.weightKg,
        serviceType: data.serviceType,
    });

    const shipment = await Shipment.create({
        ...data,
        trackingId: generateTrackingId(),
        customerId: req.user.id,            // from the token
        companyId: company._id,
        price,                               // calculated here, never from the client
        statusHistory: [{ status: "booked", by: req.user.id }],
    });

    res.status(201).json({ success: true, shipment });
};

const listMyShipments = async (req, res) => {
    const shipments = await Shipment.find({ customerId: req.user.id })
        .populate("companyId", "name")
        .sort({ createdAt: -1 });
    res.json({ success: true, shipments });
};

const getMyShipment = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid id" });
    }
    const shipment = await Shipment.findOne({ _id: req.params.id, customerId: req.user.id })
        .populate("companyId", "name phone city");
    if (!shipment) return res.status(404).json({ success: false, message: "Shipment not found" });
    res.json({ success: true, shipment });
};

// only before pickup; the status check and the update happen in one atomic step
const cancelShipment = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid id" });
    }
    const shipment = await Shipment.findOneAndUpdate(
        { _id: req.params.id, customerId: req.user.id, status: { $in: ["booked", "accepted"] } },
        {
            $set: { status: "cancelled" },
            $push: { statusHistory: { status: "cancelled", by: req.user.id } },
        },
        { new: true }
    );
    if (!shipment) {
        return res.status(400).json({ success: false, message: "Shipment not found or can no longer be cancelled" });
    }
    res.json({ success: true, shipment });
};

module.exports = { getQuote, createShipment, listMyShipments, getMyShipment, cancelShipment };