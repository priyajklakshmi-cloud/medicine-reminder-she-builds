
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addMedicine,
    getMedicines,
    getMedicineById,
    updateMedicine,
    deleteMedicine,
    markAsTaken
} = require("../controllers/medicineController");

// All routes below require login
router.use(protect);

// Add medicine
router.post("/", addMedicine);

// Get all medicines
router.get("/", getMedicines);

// Get single medicine
router.get("/:id", getMedicineById);

// Update medicine
router.put("/:id", updateMedicine);

// Delete medicine
router.delete("/:id", deleteMedicine);

// Mark as taken
router.patch("/:id/taken", markAsTaken);

module.exports = router;
