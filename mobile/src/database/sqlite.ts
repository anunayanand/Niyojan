import * as SQLite from 'expo-sqlite';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let dbInitPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync('niyojan_offline.db');
        await initTables(db);
        dbInstance = db;
        return db;
      } catch (err) {
        dbInitPromise = null;
        throw err;
      }
    })();
  }
  return dbInitPromise;
}

async function initTables(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cached_workers (
      id TEXT PRIMARY KEY,
      worker_code TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      designation_id TEXT,
      designation_name TEXT,
      company_daily_rate_paise INTEGER NOT NULL,
      worker_daily_wage_paise INTEGER NOT NULL,
      is_active INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cached_designations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      default_company_daily_rate_paise INTEGER NOT NULL,
      default_worker_daily_wage_paise INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS local_attendance (
      id TEXT PRIMARY KEY,
      worker_id TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      attendance_fraction REAL NOT NULL,
      company_amount_paise INTEGER NOT NULL,
      worker_wage_paise INTEGER NOT NULL,
      notes TEXT,
      server_id TEXT,
      sync_status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(worker_id, date)
    );
    CREATE TABLE IF NOT EXISTS pending_queue (
      operation_id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      action TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      retry_count INTEGER DEFAULT 0,
      last_error TEXT,
      status TEXT DEFAULT 'pending'
    );
  `);
}

export async function clearLocalDatabaseCache(): Promise<void> {
  try {
    const db = await getDatabase();
    await db.execAsync(`
      DELETE FROM cached_workers;
      DELETE FROM cached_designations;
      DELETE FROM local_attendance;
      DELETE FROM pending_queue;
    `);
  } catch (err) {
    console.warn('[SQLite] Failed to clear local cache on logout:', err);
  }
}

export async function cacheWorkers(workers: any[]): Promise<void> {
  if (!Array.isArray(workers) || workers.length === 0) return;
  try {
    const db = await getDatabase();
    for (const w of workers) {
      if (!w?._id) continue;
      const desName = typeof w.designationId === 'object' ? w.designationId?.name : '';
      const desId = typeof w.designationId === 'object' ? w.designationId?._id : w.designationId;
      await db.runAsync(
        `INSERT OR REPLACE INTO cached_workers 
         (id, worker_code, name, phone, designation_id, designation_name, company_daily_rate_paise, worker_daily_wage_paise, is_active, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(w._id),
          String(w.workerCode || ''),
          String(w.name || ''),
          String(w.phone || ''),
          String(desId || ''),
          String(desName || ''),
          Number(w.companyDailyRatePaise) || 0,
          Number(w.workerDailyWagePaise) || 0,
          w.isActive ? 1 : 0,
          new Date().toISOString(),
        ]
      );
    }
  } catch (err) {
    console.warn('[SQLite] Failed to cache workers:', err);
  }
}

export async function getCachedWorkers(): Promise<any[]> {
  try {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM cached_workers WHERE is_active = 1 ORDER BY name ASC');
    return rows.map((r) => ({
      _id: r.id,
      workerCode: r.worker_code,
      name: r.name,
      phone: r.phone,
      designationId: { _id: r.designation_id, name: r.designation_name },
      companyDailyRatePaise: r.company_daily_rate_paise,
      workerDailyWagePaise: r.worker_daily_wage_paise,
      isActive: Boolean(r.is_active),
    }));
  } catch (err) {
    console.warn('[SQLite] Failed to read cached workers:', err);
    return [];
  }
}

export async function queueAttendanceOperation(params: {
  action: 'mark' | 'bulk' | 'correct';
  payload: any;
}): Promise<string> {
  const db = await getDatabase();
  const operationId = `OP-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

  await db.runAsync(
    `INSERT INTO pending_queue (operation_id, entity_type, action, payload, created_at, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      operationId,
      'attendance',
      params.action,
      JSON.stringify(params.payload ?? {}),
      new Date().toISOString(),
      'pending',
    ]
  );

  return operationId;
}

export async function getPendingOperations(): Promise<any[]> {
  try {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>(
      "SELECT * FROM pending_queue WHERE status IN ('pending', 'failed') AND retry_count < 10 ORDER BY created_at ASC"
    );
    const parsed: any[] = [];
    for (const r of rows) {
      try {
        parsed.push({
          operationId: r.operation_id,
          entityType: r.entity_type,
          action: r.action,
          payload: JSON.parse(r.payload),
          createdAt: r.created_at,
          retryCount: r.retry_count,
          lastError: r.last_error,
          status: r.status,
        });
      } catch {
        // Remove corrupted queue payload so it never breaks sync loop
        await db.runAsync('DELETE FROM pending_queue WHERE operation_id = ?', [r.operation_id]).catch(() => {});
      }
    }
    return parsed;
  } catch (err) {
    console.warn('[SQLite] Failed to read pending operations:', err);
    return [];
  }
}

export async function markOperationCompleted(operationId: string): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM pending_queue WHERE operation_id = ?', [operationId]);
  } catch (err) {
    console.warn('[SQLite] markOperationCompleted error:', err);
  }
}

export async function markOperationFailed(operationId: string, errorMsg: string): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE pending_queue SET status = ?, last_error = ?, retry_count = retry_count + 1 WHERE operation_id = ?',
      ['failed', errorMsg, operationId]
    );
  } catch (err) {
    console.warn('[SQLite] markOperationFailed error:', err);
  }
}

export async function markOperationConflict(operationId: string, details: string): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE pending_queue SET status = ?, last_error = ? WHERE operation_id = ?',
      ['conflict', details, operationId]
    );
  } catch (err) {
    console.warn('[SQLite] markOperationConflict error:', err);
  }
}
