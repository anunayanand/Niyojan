import { AuditLog } from '../models';

export class AuditService {
  static async log(params: {
    adminId: string;
    action: string;
    entity: string;
    entityId?: string;
    details?: Record<string, unknown>;
    ipAddress?: string;
  }): Promise<void> {
    try {
      await AuditLog.create({
        adminId: params.adminId,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        details: params.details,
        ipAddress: params.ipAddress,
      });
    } catch (err) {
      console.error('[AuditService] Failed to create audit log:', err);
    }
  }
}
