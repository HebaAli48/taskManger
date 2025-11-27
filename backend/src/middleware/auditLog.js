import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async (userId, action, entity, entityId, details = {}, req = null) => {
  try {
    const auditLog = await AuditLog.create({
      user: userId,
      action,
      entity,
      entityId,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.headers['user-agent']
    });
    return auditLog;
  } catch (error) {
    console.error('Error creating audit log:', error);
  }
};

export const auditLogMiddleware = (action, entity) => {
  return async (req, res, next) => {
    const originalJson = res.json;

    res.json = function(data) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        createAuditLog(
          req.user._id,
          action,
          entity,
          data?.data?._id || data?._id,
          { method: req.method, path: req.path },
          req
        );
      }
      originalJson.call(this, data);
    };

    next();
  };
};
