/**
 * Reads user context forwarded by the API Gateway (x-user-id, x-user-role)
 * or falls back to a development header if configured.
 */
function authenticate(req, res, next) {
  const userId = req.headers['x-user-id'];
  const role = req.headers['x-user-role'];

  if (!userId || !role) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: missing user context',
    });
  }

  req.user = {
    id: Number(userId),
    role: String(role).toUpperCase(),
  };

  next();
}

/**
 * Role-based access control middleware.
 */
function authorize(...allowedRoles) {
  const normalized = allowedRoles.map((r) => r.toUpperCase());
  return (req, res, next) => {
    if (!req.user || !normalized.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions',
      });
    }
    next();
  };
}

module.exports = { authenticate, authorize };

