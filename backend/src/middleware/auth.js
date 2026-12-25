
const User = require('../models/User')
const { verifyToken } = require('../services/auth.service')

async function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token manquant ou invalide' })
  }

  try {
    const payload = verifyToken(token)

    const user = await User.findById(payload.userId).select('_id role')

    if (!user) {
      return res.status(401).json({ message: 'Utilisateur introuvable' })
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
    }

    next()
  } catch (err) {
    return res.status(401).json({ message: 'Token expiré ou invalide' })
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès interdit' })
    }

    next()
  }
}

module.exports = { auth, authorize }
