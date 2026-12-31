
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    age: {
        type: Number,
        required: true,
        min: 16
    },

    department: {
        type: String,
        required: true,
        enum: ["IT", "Computer", "Mechanical", "Civil", "ENTC"]
    },

    rollNumber: {
        type: String,
        required: true,
        unique: true
    }
}, { timestamps: true });

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
