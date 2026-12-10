const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Company = require("../models/company.model");

// PUBLIC: owner + company registered together
const registerCompany = async (req, res) => {
    const { ownerName, email, password, phone, companyName, companyEmail, address, city, licenseNumber } = req.body;

    if (!ownerName || !email || !password || !phone || !companyName || !address || !city) {
        return res.status(400).json({ success: false, message: "All required fields must be filled" });
    }
    if (password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (await User.findOne({ email })) {
        return res.status(409).json({ success: false, message: "Email already exists" });
    }

    const owner = await User.create({
        name: ownerName, email, phone,
        password: await bcrypt.hash(password, 10),
        role: "owner",
    });

    try {
        const company = await Company.create({
            name: companyName, owner: owner._id,
            email: companyEmail || email, phone, address, city, licenseNumber,
        });
        owner.companyId = company._id;
        await owner.save();

        const token = jwt.sign({ id: owner._id, role: owner.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(201).json({
            success: true,
            message: "Company registered. Waiting for admin approval.",
            user: { id: owner._id, name: owner.name, email: owner.email, role: owner.role },
        });
    } catch (error) {
        await User.findByIdAndDelete(owner._id);   // roll back so the email isn't stuck
        throw error;
    }
};   // <-- registerCompany ends HERE

// PUBLIC: approved companies only (used by the customer picker)
const listApprovedCompanies = async (req, res) => {
    const companies = await Company.find({ status: "approved" }).select("name city");
    res.json({ success: true, companies });
};

// SUPERADMIN: all companies, optional ?status=pending
const listCompanies = async (req, res) => {
    const filter = req.query.status ? { status: req.query.status } : {};
    const companies = await Company.find(filter)
        .populate("owner", "name email phone")
        .sort({ createdAt: -1 });
    res.json({ success: true, companies });
};

// SUPERADMIN: approve or reject
const updateCompanyStatus = async (req, res) => {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const company = await Company.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });

    res.json({ success: true, company });
};

module.exports = { registerCompany, listApprovedCompanies, listCompanies, updateCompanyStatus };