const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority } = req.body;

  if (!title) {
    throw new ApiError(400, 'Task title is required');
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'PENDING',
      priority: priority || 'MEDIUM',
      userId: req.user.id,
    },
  });

  return res.status(201).json(new ApiResponse(201, task, 'Task created successfully'));
});

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: {
      userId: req.user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return res.status(200).json(new ApiResponse(200, tasks, 'Tasks fetched successfully'));
});

const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: {
      id,
      userId: req.user.id,
    },
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return res.status(200).json(new ApiResponse(200, task, 'Task fetched successfully'));
});

const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority } = req.body;

  const existingTask = await prisma.task.findFirst({
    where: {
      id,
      userId: req.user.id,
    },
  });

  if (!existingTask) {
    throw new ApiError(404, 'Task not found');
  }

  const updatedTask = await prisma.task.update({
    where: {
      id,
    },
    data: {
      title: title !== undefined ? title : existingTask.title,
      description: description !== undefined ? description : existingTask.description,
      status: status !== undefined ? status : existingTask.status,
      priority: priority !== undefined ? priority : existingTask.priority,
    },
  });

  return res.status(200).json(new ApiResponse(200, updatedTask, 'Task updated successfully'));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const existingTask = await prisma.task.findFirst({
    where: {
      id,
      userId: req.user.id,
    },
  });

  if (!existingTask) {
    throw new ApiError(404, 'Task not found');
  }

  await prisma.task.delete({
    where: {
      id,
    },
  });

  return res.status(200).json(new ApiResponse(200, {}, 'Task deleted successfully'));
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
