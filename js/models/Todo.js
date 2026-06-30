const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "할일 내용을 입력해주세요."],
      trim: true,
      maxlength: [500, "할일은 500자 이하로 입력해주세요."],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    startDate: { type: String, default: "", trim: true },
    endDate: { type: String, default: "", trim: true },
    startTime: { type: String, default: "", trim: true },
    endTime: { type: String, default: "", trim: true },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    category: {
      type: String,
      enum: ["study", "work", "personal", "other"],
      default: "other",
    },
    memo: { type: String, default: "", trim: true, maxlength: 2000 },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Todo", todoSchema);
