import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'user_created', 'user_updated', 'user_deleted',
      'task_created', 'task_updated', 'task_deleted', 'task_assigned',
      'task_status_changed', 'task_completed',
      'checklist_item_checked', 'checklist_item_unchecked',
      'project_created', 'project_updated', 'project_deleted',
      'manager_added_to_project', 'manager_removed_from_project',
      'file_uploaded', 'file_deleted',
      'login', 'logout', 'first_login', 'password_set'
    ]
  },
  entity: {
    type: String,
    enum: ['user', 'task', 'file', 'auth', 'project'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  }
}, {
  timestamps: true
});

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ entity: 1, entityId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });

export default mongoose.model('AuditLog', auditLogSchema);
