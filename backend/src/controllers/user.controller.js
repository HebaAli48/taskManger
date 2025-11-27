import User from '../models/User.js';
import { createAuditLog } from '../middleware/auditLog.js';

export const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = {};

    if (role) filter.role = role;

    // Admin sees all users
    // Manager sees only regular users (not admins or other managers)
    if (req.user.role === 'manager') {
      filter.role = 'user';
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    let userRole = role;
    if (req.user.role === 'manager') {
      userRole = 'user';
    }

    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      createdBy: req.user._id
    });

    await createAuditLog(req.user._id, 'user_created', 'user', user._id, { email, role: userRole }, req);

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updates = req.body;
    if (updates.password) {
      user.password = updates.password;
      delete updates.password;
    }

    Object.keys(updates).forEach(key => {
      user[key] = updates[key];
    });

    await user.save();
    await createAuditLog(req.user._id, 'user_updated', 'user', user._id, updates, req);

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json(userResponse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    await createAuditLog(req.user._id, 'user_deleted', 'user', user._id, { email: user.email }, req);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
