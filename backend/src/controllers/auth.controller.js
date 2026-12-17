const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { hashPassword, comparePassword, signToken } = require('../services/auth.service');

async function register(req, res) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'email, password et name sont requis' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email déjà utilisé' });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      name,
      role: 'USER',
    });

    await AuditLog.create({
      userId: user._id,
      action: 'REGISTER',
      target: user._id.toString(),
      details: { email: user.email },
      ip: req.ip,
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error('[AUTH] register error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email et password sont requis' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN',
      target: user._id.toString(),
      details: { email: user.email },
      ip: req.ip,
    });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error('[AUTH] login error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { register, login };