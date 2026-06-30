const express = require("express");
const Todo = require("../models/Todo");

const router = express.Router();

function pickTodoFields(body) {
  const fields = {};
  if (body.title !== undefined) fields.title = body.title;
  if (body.completed !== undefined) fields.completed = body.completed;
  if (body.startDate !== undefined) fields.startDate = body.startDate;
  if (body.endDate !== undefined) fields.endDate = body.endDate;
  if (body.startTime !== undefined) fields.startTime = body.startTime;
  if (body.endTime !== undefined) fields.endTime = body.endTime;
  if (body.priority !== undefined) fields.priority = body.priority;
  if (body.category !== undefined) fields.category = body.category;
  if (body.memo !== undefined) fields.memo = body.memo;
  return fields;
}

router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ message: "할일 목록 조회에 실패했습니다." });
  }
});

router.post("/", async (req, res) => {
  try {
    const todo = await Todo.create(pickTodoFields(req.body));
    res.status(201).json(todo);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "할일 생성에 실패했습니다." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, pickTodoFields(req.body), {
      new: true,
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: "할일을 찾을 수 없습니다." });
    }

    res.json(todo);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "유효하지 않은 할일 ID입니다." });
    }
    res.status(500).json({ message: "할일 수정에 실패했습니다." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: "할일을 찾을 수 없습니다." });
    }
    res.json({ message: "삭제되었습니다." });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "유효하지 않은 할일 ID입니다." });
    }
    res.status(500).json({ message: "할일 삭제에 실패했습니다." });
  }
});

module.exports = router;
