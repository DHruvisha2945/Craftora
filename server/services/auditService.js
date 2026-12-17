const AuditLog = require("../models/auditLogModel");

const logAdminAction = async ({
  admin,
  action,
  targetType,
  targetId = "",
  summary,
  details = {}
}) => {
  try {
    if (!admin || !action || !targetType || !summary) return null;

    return await AuditLog.create({
      admin,
      action,
      targetType,
      targetId: String(targetId || ""),
      summary,
      details
    });
  } catch (error) {
    console.error("Audit log error:", error.message);
    return null;
  }
};

module.exports = logAdminAction;
