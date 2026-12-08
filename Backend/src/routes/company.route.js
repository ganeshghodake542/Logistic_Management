const router = require("express").Router();
const c = require("../controllers/company.controller");
const userAuth = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");

router.post("/register", c.registerCompany);
router.get("/approved", c.listApprovedCompanies);
router.get("/", userAuth, authorizeRoles("superadmin"), c.listCompanies);
router.patch("/:id/status", userAuth, authorizeRoles("superadmin"), c.updateCompanyStatus);

module.exports = router;