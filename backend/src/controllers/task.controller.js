import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import { createAuditLog } from '../middleware/auditLog.js';
import { sendNotification } from '../services/notification.service.js';

export const createTask = async (req, res) => {
  try {
    const { title, description, type, checklist, assignedTo, project, deadline, priority, tags } = req.body;

    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return res.status(404).json({ message: 'Assigned user not found' });
    }

    const taskData = {
      title,
      description,
      type,
      project,
      assignedTo,
      createdBy: req.user._id,
      deadline: new Date(deadline),
      priority: priority || 'medium',
      tags: tags || []
    };

    if (type === 'checklist' && checklist) {
      // Parse checklist if it's a string
      const checklistArray = typeof checklist === 'string' ? JSON.parse(checklist) : checklist;
      taskData.checklist = checklistArray.map(item => ({
        text: typeof item === 'string' ? item : item.text,
        completed: false
      }));
    }

    if (req.files && req.files.length > 0) {
      taskData.attachments = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        mimetype: file.mimetype,
        size: file.size
      }));
    }

    const task = await Task.create(taskData);
    await task.populate('assignedTo createdBy project', 'name email');

    // Get project name for audit log
    const projectData = await Project.findById(project);

    // Create detailed audit log
    const auditDetails = {
      taskTitle: title,
      projectName: projectData?.name || 'Unknown Project',
      assignedToName: assignedUser.name,
      assignedToRole: assignedUser.role,
      deadline: new Date(deadline).toLocaleDateString(),
      priority,
      type,
      description: description?.substring(0, 100)
    };

    if (type === 'checklist' && taskData.checklist) {
      auditDetails.checklistItems = taskData.checklist.length;
    }

    await createAuditLog(req.user._id, 'task_created', 'task', task._id, auditDetails, req);

    const notification = await Notification.create({
      recipient: assignedTo,
      sender: req.user._id,
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${title}"`,
      task: task._id
    });

    sendNotification(assignedTo, notification);

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.query;
    const filter = {};

    if (req.user.role === 'user') {
      filter.assignedTo = req.user._id;
    } else if (req.user.role === 'manager') {
      filter.createdBy = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo && req.user.role !== 'user') filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate('assignedTo createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo createdBy', 'name email avatar')
      .populate('checklist.completedBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role === 'user' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project assignedTo');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Track changes for audit log
    const changes = {};
    const updates = req.body;

    Object.keys(updates).forEach(key => {
      if (key === 'assignedTo') {
        if (task[key]?.toString() !== updates[key]) {
          changes[key] = {
            from: task[key],
            to: updates[key]
          };
        }
      } else if (task[key] !== updates[key]) {
        changes[key] = {
          from: task[key],
          to: updates[key]
        };
      }
      task[key] = updates[key];
    });

    await task.save();
    await task.populate('assignedTo createdBy project', 'name email');

    // Create detailed audit log
    const changeDetails = {
      taskTitle: task.title,
      projectName: task.project?.name || 'Unknown Project',
      changes: {}
    };

    if (changes.title) changeDetails.changes.title = `"${changes.title.from}" → "${changes.title.to}"`;
    if (changes.status) changeDetails.changes.status = `${changes.status.from} → ${changes.status.to}`;
    if (changes.priority) changeDetails.changes.priority = `${changes.priority.from} → ${changes.priority.to}`;
    if (changes.description) changeDetails.changes.description = 'Updated';
    if (changes.deadline) {
      changeDetails.changes.deadline = `${new Date(changes.deadline.from).toLocaleDateString()} → ${new Date(changes.deadline.to).toLocaleDateString()}`;
    }
    if (changes.assignedTo) {
      const oldUser = await User.findById(changes.assignedTo.from);
      const newUser = await User.findById(changes.assignedTo.to);
      changeDetails.changes.assignedTo = `${oldUser?.name || 'Unknown'} → ${newUser?.name || 'Unknown'}`;
    }

    await createAuditLog(req.user._id, 'task_updated', 'task', task._id, changeDetails, req);

    const notification = await Notification.create({
      recipient: task.assignedTo._id,
      sender: req.user._id,
      type: 'task_updated',
      title: 'Task Updated',
      message: `Task "${task.title}" has been updated`,
      task: task._id
    });

    sendNotification(task.assignedTo._id, notification);

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task status' });
    }

    const oldStatus = task.status;
    task.status = status;

    if (status === 'completed') {
      task.completedAt = new Date();
    }

    await task.save();
    await task.populate('assignedTo createdBy', 'name email');

    // Create detailed audit log for status change
    const auditDetails = {
      taskTitle: task.title,
      projectName: task.project?.name || 'Unknown Project',
      statusChange: `${oldStatus} → ${status}`,
      completedAt: status === 'completed' ? new Date().toLocaleString() : null
    };

    await createAuditLog(req.user._id, 'task_status_changed', 'task', task._id, auditDetails, req);

    const notification = await Notification.create({
      recipient: task.createdBy,
      sender: req.user._id,
      type: status === 'completed' ? 'task_completed' : 'task_updated',
      title: status === 'completed' ? 'Task Completed' : 'Task Status Updated',
      message: `Task "${task.title}" status changed to ${status}`,
      task: task._id
    });

    sendNotification(task.createdBy, notification);

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateChecklistItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { completed } = req.body;

    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const checklistItem = task.checklist.id(itemId);
    if (!checklistItem) {
      return res.status(404).json({ message: 'Checklist item not found' });
    }

    checklistItem.completed = completed;
    if (completed) {
      checklistItem.completedBy = req.user._id;
      checklistItem.completedAt = new Date();
    } else {
      checklistItem.completedBy = null;
      checklistItem.completedAt = null;
    }

    await task.save();
    await task.populate('assignedTo createdBy', 'name email');
    await task.populate('checklist.completedBy', 'name email');

    // Calculate checklist progress
    const totalItems = task.checklist.length;
    const completedItems = task.checklist.filter(item => item.completed).length;

    await createAuditLog(
      req.user._id,
      completed ? 'checklist_item_checked' : 'checklist_item_unchecked',
      'task',
      task._id,
      {
        taskTitle: task.title,
        projectName: task.project?.name || 'Unknown Project',
        checklistItem: checklistItem.text,
        action: completed ? 'checked' : 'unchecked',
        progress: `${completedItems}/${totalItems} completed`
      },
      req
    );

    const notification = await Notification.create({
      recipient: task.createdBy,
      sender: req.user._id,
      type: 'checklist_item_completed',
      title: 'Checklist Item Updated',
      message: `Checklist item "${checklistItem.text}" marked as ${completed ? 'completed' : 'incomplete'} in task "${task.title}"`,
      task: task._id
    });

    sendNotification(task.createdBy, notification);

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project assignedTo');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    // Save task details for audit log before deletion
    const auditDetails = {
      taskTitle: task.title,
      projectName: task.project?.name || 'Unknown Project',
      assignedToName: task.assignedTo?.name || 'Unassigned',
      status: task.status,
      priority: task.priority
    };

    await Task.findByIdAndDelete(req.params.id);
    await createAuditLog(req.user._id, 'task_deleted', 'task', task._id, auditDetails, req);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTaskSuggestions = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 2) {
      return res.json([]);
    }

    const tasks = await Task.find({
      createdBy: req.user._id,
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    })
    .select('title description')
    .limit(5);

    const suggestions = [...new Set(tasks.map(t => t.title))];
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
