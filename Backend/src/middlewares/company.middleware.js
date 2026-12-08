const Company = require("../models/company.model");

const requireApprovedCompany = async (req, res, next) => {
  const company = req.user.companyId && await Company.findById(req.user.companyId);
  if (!company || company.status !== "approved") {
    return res.status(403).json({ success: false, message: "Company not approved" });
  }
  next();
};

module.exports = requireApprovedCompany;