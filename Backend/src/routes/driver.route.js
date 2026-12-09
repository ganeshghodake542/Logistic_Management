const router = require("express").Router();
const c = require("../controllers/vehicle.controller");
const userAuth = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const requireApprovedCompany = require("../middlewares/company.middleware");

router.use(userAuth, authorizeRoles("owner"), requireApprovedCompany);

router.post("/", c.createDriver);
router.get("/", c.listDrivers);
router.patch("/:id", c.updateDriver);

module.exports = router;