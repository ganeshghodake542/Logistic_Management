const mongoose = require("mongoose");

const vehicalSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true,
        index: true,
    },

    number: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },

    type: {
        type: String,
        enum: ["bike", "van", "truck", "container"],
        required: true
    },
    capacityKg: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ["available", "on_trip", "maintenance"],
        default: " available"
    },
    isActive: {
        type: Boolean,
        default: true
    },
},
    {
        timestamps: true
    }
);


vehicleSchema.index(
    {
        companyId: 1, number: 1
    }, {
    unique: true
}
);

module.exports = mongoose.model("Vehicle", vehicleSchema);