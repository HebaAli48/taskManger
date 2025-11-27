import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createAuditLog } from '../middleware/auditLog.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d'
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user'
    });

    await createAuditLog(user._id, 'user_created', 'user', user._id, { email }, req);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is inactive' });
    }

    // Check if user needs to set password for first time
    if (!user.password || user.requirePasswordChange) {
      // For first-time login, don't require password
      await createAuditLog(user._id, 'first_login', 'auth', user._id, { email }, req);

      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        requirePasswordChange: true,
        token: generateToken(user._id)
      });
    }

    // Validate password for existing users
    if (!password) {
      return res.status(401).json({ message: 'Password is required' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    await createAuditLog(user._id, 'login', 'auth', user._id, { email }, req);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      requirePasswordChange: false,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const setPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = password;
    user.requirePasswordChange = false;
    await user.save();

    await createAuditLog(user._id, 'password_set', 'auth', user._id, {}, req);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      requirePasswordChange: false,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
