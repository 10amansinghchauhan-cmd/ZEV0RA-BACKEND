const express = require("express");
const support = require("../controllers/supportController");
const validate = require("../middleware/validate");
const { authenticate, requireUser, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/staffValidators");

const router = express.Router();

// Customer
router.post("/tickets", authenticate, requireUser, validate({ body: v.createTicketSchema }), support.createTicket);
router.get("/tickets", authenticate, requireUser, support.myTickets);
router.get("/tickets/:id", authenticate, support.getTicket);
router.post("/tickets/:id/messages", authenticate, support.replyTicket);
router.post("/returns", authenticate, requireUser, support.createReturnRequest);
router.post("/refunds", authenticate, requireUser, support.createRefundRequest);

// Staff
router.get("/admin/tickets", authenticate, requireStaff, requirePermission(PERMISSIONS.SUPPORT_MANAGE), support.listTickets);
router.patch("/admin/tickets/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.SUPPORT_MANAGE), support.updateTicket);

module.exports = router;
