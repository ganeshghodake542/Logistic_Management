const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
    {
        contactName: {
            type: String,
            required: true,
            trim: true
        },
        contactPhone: {
            type: String,
            required: true,
            trim: true
        },
        address: {
            type: Dtring,
            required: true,
            trim: true
        },
        city: {
            type: String,
            required: true,
            trim: true
        },
        pincode: {
            type: String,
            required: true,
            trim: true
        },
    },

    { _id: false }

);



const shipmentSchema = new mongoose.Schema(
    {
        trackingId: {
            type: String,
            required: true,
            unique: true
        },

        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        companyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
            index: true
        },
        pickup: {
            type: addressSchema,
            required: true
        },
        drop: {

            type: addressSchema,
            required: true
        },

        parcel: {
            description: { type: String, required: true, trim: true },
            weightKg: { type: Number, required: true, min: 0.1, max: 1000 },
        },

        serviceType: { type: String, enum: ["standard", "express"], default: "standard" },

        price: { type: Number, required: true },

        status: {
            type: String,
            enum: ["booked", "accepted", "assigned", "picked_up", "in_transit", "delivered", "cancelled"],
            default: "booked",
        },
        statusHistory: [
            {
                status: String,
                at: { type: Date, default: Date.now },
                by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
                _id: false,
            },
        ],

        driverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Shipment", shipmentSchema);