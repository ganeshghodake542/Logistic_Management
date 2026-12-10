const router = require("express").Router();
const c = require("../controllers/shipment.controller");
const userAuth = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");



router.use(userAuth , authorizeRoles("coustomer"));


router.post("/quote", c.getQuote);
router.post("/", c.createShipment);
router.get("/", c.listMyShipments);
router.get("/:id", c.getMyShipment);
router.patch("/:id/cancel", c.cancelShipment);

module.exports = router;