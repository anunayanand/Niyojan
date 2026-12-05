import {
  getPendingOperations,
  markOperationCompleted,
  markOperationFailed,
  markOperationConflict,
} from '../database/sqlite';
import { apiRequest, getStoredAccessToken } from './api';

export interface SyncResult {
  total: number;
  synced: number;
  failed: number;
  conflicts: number;
}

let isSyncInProgress = false;

export class SyncService {
  static async syncPendingQueue(): Promise<SyncResult> {
    if (isSyncInProgress) {
      return { total: 0, synced: 0, failed: 0, conflicts: 0 };
    }

    const token = await getStoredAccessToken();
    if (!token) {
      return { total: 0, synced: 0, failed: 0, conflicts: 0 };
    }

    isSyncInProgress = true;
    try {
      const queue = await getPendingOperations();
      const result: SyncResult = {
        total: queue.length,
        synced: 0,
        failed: 0,
        conflicts: 0,
      };

      if (queue.length === 0) {
        return result;
      }

      for (const op of queue) {
        try {
          if (op.action === 'mark') {
            await apiRequest('/attendance', {
              method: 'POST',
              body: JSON.stringify(op.payload),
            });
            await markOperationCompleted(op.operationId);
            result.synced += 1;
          } else if (op.action === 'bulk') {
            await apiRequest('/attendance/bulk', {
              method: 'POST',
              body: JSON.stringify(op.payload),
            });
            await markOperationCompleted(op.operationId);
            result.synced += 1;
          } else if (op.action === 'correct') {
            await apiRequest(`/attendance/${op.payload.attendanceId}/correct`, {
              method: 'PATCH',
              body: JSON.stringify({
                status: op.payload.status,
                correctionReason: op.payload.correctionReason,
                notes: op.payload.notes,
              }),
            });
            await markOperationCompleted(op.operationId);
            result.synced += 1;
          }
        } catch (err: any) {
          console.error(`[SyncService] Failed op ${op.operationId}:`, err);

          const msg = err?.message || '';
          if (msg.includes('DUPLICATE_ATTENDANCE') || msg.includes('already marked')) {
            await markOperationConflict(op.operationId, msg);
            result.conflicts += 1;
          } else {
            await markOperationFailed(op.operationId, msg || 'Network error');
            result.failed += 1;
          }
        }
      }

      return result;
    } finally {
      isSyncInProgress = false;
    }
  }
}
