
const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
    {
        medicineName: {
            type: String,
            required: [true, "Medicine name is required"],
            trim: true
        },
        dosage: {
            type: String,
            required: [true, "Dosage is required"],
            trim: true
        },
        date: {
            type: Date,
            required: [true, "Date is required"]
        },
        time: {
            type: String,
            required: [true, "Time is required"]
        },
        notes: {
            type: String,
            default: "",
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Taken"],
            default: "Pending"
        },
        takenAt: {
            type: Date,
            default: null
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Medicine", medicineSchema);
