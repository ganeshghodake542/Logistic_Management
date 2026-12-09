const router = require("express").Router();
const c = require("../controllers/vehicle.controller");
const userAuth = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const requireApprovedCompany = require("../middlewares/company.middleware");

router.use(userAuth, authorizeRoles("owner"), requireApprovedCompany);

router.post("/", c.createVehicle);
router.get("/", c.listVehicles);
router.patch("/:id", c.updateVehicle);
router.delete("/:id", c.deleteVehicle);

module.exports = router;