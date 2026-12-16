
const Medicine = require("../models/Medicine");

// ADD MEDICINE
const addMedicine = async (req, res) => {
    try {
        const { medicineName, dosage, date, time, notes } = req.body;

        if (!medicineName || !dosage || !date || !time) {
            return res.status(400).json({
                message: "Medicine name, dosage, date and time are required"
            });
        }

        const medicine = await Medicine.create({
            medicineName,
            dosage,
            date,
            time,
            notes,
            user: req.user.id
        });

        res.status(201).json({
            message: "Medicine added successfully",
            medicine
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to add medicine",
            error: error.message
        });
    }
};

// GET ALL MEDICINES
const getMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.user.id
        }).sort({ date: 1, time: 1 });

        res.status(200).json(medicines);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch medicines",
            error: error.message
        });
    }
};

// GET SINGLE MEDICINE
const getMedicineById = async (req, res) => {
    try {
        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.status(200).json(medicine);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch medicine",
            error: error.message
        });
    }
};

// UPDATE MEDICINE
const updateMedicine = async (req, res) => {
    try {
        const allowedFields = [
            "medicineName",
            "dosage",
            "date",
            "time",
            "notes"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine updated successfully",
            medicine
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update medicine",
            error: error.message
        });
    }
};

// DELETE MEDICINE
const deleteMedicine = async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete medicine",
            error: error.message
        });
    }
};

// MARK MEDICINE AS TAKEN
const markAsTaken = async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                status: "Taken",
                takenAt: new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine marked as Taken",
            medicine
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update medicine status",
            error: error.message
        });
    }
};

module.exports = {
    addMedicine,
    getMedicines,
    getMedicineById,
    updateMedicine,
    deleteMedicine,
    markAsTaken
};
