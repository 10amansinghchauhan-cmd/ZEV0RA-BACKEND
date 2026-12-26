const mongoose = require("mongoose");

/** Manager-assigned task for department staff. */
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
    status: { type: String, enum: ["pending", "in-progress", "completed", "cancelled"], default: "pending" },
    dueAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ department: 1, status: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });

module.exports = mongoose.model("Task", taskSchema);
