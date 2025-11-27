import Project from '../models/Project.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { createAuditLog } from '../middleware/auditLog.js';

export const createProject = async (req, res) => {
  try {
    const { name, description, managers, members, icon, color } = req.body;

    // Verify managers exist and have manager role
    if (managers && managers.length > 0) {
      const managerUsers = await User.find({ _id: { $in: managers }, role: 'manager' });
      if (managerUsers.length !== managers.length) {
        return res.status(400).json({ message: 'Some specified managers are invalid or not managers' });
      }
    }

    const project = await Project.create({
      name,
      description,
      managers: managers || [],
      members: members || [],
      icon: icon || 'folder',
      color: color || '#2196F3',
      createdBy: req.user._id
    });

    await project.populate('managers members createdBy', 'name email role');

    // Get manager names for audit log
    const managerNames = project.managers.map(m => m.name).join(', ');
    await createAuditLog(
      req.user._id,
      'project_created',
      'project',
      project._id,
      {
        projectName: name,
        managers: managerNames || 'None',
        icon,
        color,
        description: description?.substring(0, 100)
      },
      req
    );

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    // Managers and users only see active projects (not archived)
    // Admin can see all projects or filter by status
    if (req.user.role === 'admin') {
      // Admin can filter by status, or see all if no status filter
      if (status) {
        filter.status = status;
      }
      // If no status filter, admin sees all including archived
    } else {
      // Managers and users only see active projects
      if (status && status !== 'archived') {
        filter.status = status;
      } else {
        // Default to active for non-admin users
        filter.status = 'active';
      }
    }

    // Managers see only their projects
    if (req.user.role === 'manager') {
      filter.managers = req.user._id;
    }

    // Users see only projects where they have tasks
    if (req.user.role === 'user') {
      const userTasks = await Task.find({ assignedTo: req.user._id }).distinct('project');
      filter._id = { $in: userTasks };
    }

    const projects = await Project.find(filter)
      .populate('managers members createdBy', 'name email role avatar')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('managers members createdBy', 'name email role avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check authorization
    if (req.user.role === 'manager') {
      const isManager = project.managers.some(m => m._id.toString() === req.user._id.toString());
      if (!isManager) {
        return res.status(403).json({ message: 'Not authorized to view this project' });
      }
    }

    // Get project statistics
    const taskStats = await Task.aggregate([
      { $match: { project: project._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const stats = {
      total: 0,
      pending: 0,
      'in-progress': 0,
      completed: 0,
      cancelled: 0
    };

    taskStats.forEach(stat => {
      stats[stat._id] = stat.count;
      stats.total += stat.count;
    });

    res.json({ ...project.toObject(), stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only admin can update projects
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update projects' });
    }

    const updates = req.body;

    // Verify managers if being updated
    if (updates.managers) {
      const managerUsers = await User.find({ _id: { $in: updates.managers }, role: 'manager' });
      if (managerUsers.length !== updates.managers.length) {
        return res.status(400).json({ message: 'Some specified managers are invalid' });
      }
    }

    // Track what changed for audit log
    const changes = {};
    Object.keys(updates).forEach(key => {
      if (key === 'managers' || key === 'members') {
        changes[key] = {
          from: project[key],
          to: updates[key]
        };
      } else if (project[key] !== updates[key]) {
        changes[key] = {
          from: project[key],
          to: updates[key]
        };
      }
      project[key] = updates[key];
    });

    await project.save();
    await project.populate('managers members createdBy', 'name email role avatar');

    // Create detailed audit log
    const changeDetails = {
      projectName: project.name,
      changes: {}
    };

    if (changes.name) changeDetails.changes.name = `"${changes.name.from}" → "${changes.name.to}"`;
    if (changes.status) changeDetails.changes.status = `${changes.status.from} → ${changes.status.to}`;
    if (changes.description) changeDetails.changes.description = 'Updated';
    if (changes.icon) changeDetails.changes.icon = `${changes.icon.from} → ${changes.icon.to}`;
    if (changes.color) changeDetails.changes.color = `${changes.color.from} → ${changes.color.to}`;
    if (changes.managers) {
      const oldManagers = await User.find({ _id: { $in: changes.managers.from } });
      const newManagers = await User.find({ _id: { $in: changes.managers.to } });
      changeDetails.changes.managers = `[${oldManagers.map(m => m.name).join(', ')}] → [${newManagers.map(m => m.name).join(', ')}]`;
    }

    await createAuditLog(req.user._id, 'project_updated', 'project', project._id, changeDetails, req);

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('managers members', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Soft delete: Change status to archived instead of deleting
    const oldStatus = project.status;
    project.status = 'archived';
    await project.save();

    // Create audit log with complete details
    await createAuditLog(
      req.user._id,
      'project_deleted',
      'project',
      project._id,
      {
        projectName: project.name,
        previousStatus: oldStatus,
        managers: project.managers.map(m => m.name).join(', ') || 'None',
        action: 'Soft deleted (archived)'
      },
      req
    );

    res.json({ message: 'Project archived successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addManagerToProject = async (req, res) => {
  try {
    const { managerId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Verify user is a manager
    const manager = await User.findOne({ _id: managerId, role: 'manager' });
    if (!manager) {
      return res.status(400).json({ message: 'User is not a manager' });
    }

    // Check if already a manager
    if (project.managers.includes(managerId)) {
      return res.status(400).json({ message: 'User is already a manager of this project' });
    }

    project.managers.push(managerId);
    await project.save();
    await project.populate('managers members createdBy', 'name email role avatar');

    await createAuditLog(req.user._id, 'manager_added_to_project', 'project', project._id, { managerId, managerName: manager.name }, req);

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeManagerFromProject = async (req, res) => {
  try {
    const { managerId } = req.params;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.managers = project.managers.filter(m => m.toString() !== managerId);
    await project.save();
    await project.populate('managers members createdBy', 'name email role avatar');

    await createAuditLog(req.user._id, 'manager_removed_from_project', 'project', project._id, { managerId }, req);

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check authorization
    if (req.user.role === 'manager') {
      const isManager = project.managers.some(m => m.toString() === req.user._id.toString());
      if (!isManager) {
        return res.status(403).json({ message: 'Not authorized to view this project' });
      }
    }

    const tasks = await Task.find({ project: project._id })
      .populate('assignedTo createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjectUsers = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get all users who have tasks in this project
    const taskUsers = await Task.find({ project: project._id }).distinct('assignedTo');

    const users = await User.find({
      $or: [
        { _id: { $in: project.managers } },
        { _id: { $in: project.members } },
        { _id: { $in: taskUsers } }
      ]
    }).select('-password');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
