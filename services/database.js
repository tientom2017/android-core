import * as SQLite from 'expo-sqlite';

class DatabaseService {
  constructor() {
    this.db = null;
  }

  /**
   * Khởi tạo database connection
   */
  async init() {
    try {
      this.db = await SQLite.openDatabaseAsync('baseapp.db');
      return true;
    } catch (error) {
      console.error('Error initializing database:', error);
      return false;
    }
  }

  /**
   * Tạo bảng với schema động
   * @param {string} tableName - Tên bảng
   * @param {Object} schema - Schema object {columnName: 'TYPE', ...}
   * @param {Array} primaryKeys - Mảng các primary keys
   */
  async createTable(tableName, schema, primaryKeys = ['id']) {
    if (!this.db) {
      await this.init();
    }

    try {
      // Kiểm tra xem có PRIMARY KEY trong schema definition chưa
      const hasPrimaryKeyInSchema = Object.values(schema).some(
        type => typeof type === 'string' && type.toUpperCase().includes('PRIMARY KEY')
      );

      const columns = Object.entries(schema)
        .map(([name, type]) => `${name} ${type}`)
        .join(', ');

      // Chỉ thêm PRIMARY KEY nếu chưa có trong schema definition
      const primaryKeyDef = !hasPrimaryKeyInSchema && primaryKeys.length > 0 
        ? `, PRIMARY KEY (${primaryKeys.join(', ')})` 
        : '';

      const query = `CREATE TABLE IF NOT EXISTS ${tableName} (${columns}${primaryKeyDef})`;
      
      await this.db.execAsync(query);
      return true;
    } catch (error) {
      console.error(`Error creating table ${tableName}:`, error);
      return false;
    }
  }

  /**
   * Xóa bảng
   */
  async dropTable(tableName) {
    if (!this.db) {
      await this.init();
    }

    try {
      await this.db.execAsync(`DROP TABLE IF EXISTS ${tableName}`);
      return true;
    } catch (error) {
      console.error(`Error dropping table ${tableName}:`, error);
      return false;
    }
  }

  /**
   * Thực thi query với parameters
   */
  async executeQuery(query, params = []) {
    if (!this.db) {
      await this.init();
    }

    try {
      const result = await this.db.runAsync(query, params);
      return { success: true, result };
    } catch (error) {
      console.error('Error executing query:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Lấy tất cả records từ bảng
   */
  async getAll(tableName, orderBy = null) {
    if (!this.db) {
      await this.init();
    }

    try {
      const orderClause = orderBy ? `ORDER BY ${orderBy}` : '';
      const query = `SELECT * FROM ${tableName} ${orderClause}`;
      const result = await this.db.getAllAsync(query);
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error getting all from ${tableName}:`, error);
      return { success: false, error: error.message, data: [] };
    }
  }

  /**
   * Lấy record theo ID
   */
  async getById(tableName, id, idColumn = 'id') {
    if (!this.db) {
      await this.init();
    }

    try {
      const query = `SELECT * FROM ${tableName} WHERE ${idColumn} = ? LIMIT 1`;
      const result = await this.db.getFirstAsync(query, [id]);
      return { success: true, data: result || null };
    } catch (error) {
      console.error(`Error getting by id from ${tableName}:`, error);
      return { success: false, error: error.message, data: null };
    }
  }

  /**
   * Tìm kiếm records với điều kiện
   */
  async find(tableName, conditions = {}, orderBy = null, limit = null) {
    if (!this.db) {
      await this.init();
    }

    try {
      const whereClause = Object.keys(conditions).length > 0
        ? 'WHERE ' + Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
        : '';
      const params = Object.values(conditions);
      
      const orderClause = orderBy ? `ORDER BY ${orderBy}` : '';
      const limitClause = limit ? `LIMIT ${limit}` : '';
      
      const query = `SELECT * FROM ${tableName} ${whereClause} ${orderClause} ${limitClause}`;
      const result = await this.db.getAllAsync(query, params);
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error finding in ${tableName}:`, error);
      return { success: false, error: error.message, data: [] };
    }
  }

  /**
   * Insert record
   */
  async insert(tableName, data) {
    if (!this.db) {
      await this.init();
    }

    try {
      const columns = Object.keys(data).join(', ');
      const placeholders = Object.keys(data).map(() => '?').join(', ');
      const values = Object.values(data);

      const query = `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`;
      const result = await this.db.runAsync(query, values);
      
      return { 
        success: true, 
        insertId: result.lastInsertRowId,
        changes: result.changes 
      };
    } catch (error) {
      console.error(`Error inserting into ${tableName}:`, error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update record
   */
  async update(tableName, id, data, idColumn = 'id') {
    if (!this.db) {
      await this.init();
    }

    try {
      const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
      const values = [...Object.values(data), id];

      const query = `UPDATE ${tableName} SET ${setClause} WHERE ${idColumn} = ?`;
      const result = await this.db.runAsync(query, values);
      
      return { 
        success: true, 
        changes: result.changes 
      };
    } catch (error) {
      console.error(`Error updating ${tableName}:`, error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete record
   */
  async delete(tableName, id, idColumn = 'id') {
    if (!this.db) {
      await this.init();
    }

    try {
      const query = `DELETE FROM ${tableName} WHERE ${idColumn} = ?`;
      const result = await this.db.runAsync(query, [id]);
      
      return { 
        success: true, 
        changes: result.changes 
      };
    } catch (error) {
      console.error(`Error deleting from ${tableName}:`, error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Đếm số records
   */
  async count(tableName, conditions = {}) {
    if (!this.db) {
      await this.init();
    }

    try {
      const whereClause = Object.keys(conditions).length > 0
        ? 'WHERE ' + Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
        : '';
      const params = Object.values(conditions);

      const query = `SELECT COUNT(*) as count FROM ${tableName} ${whereClause}`;
      const result = await this.db.getFirstAsync(query, params);
      
      return { success: true, count: result?.count || 0 };
    } catch (error) {
      console.error(`Error counting ${tableName}:`, error);
      return { success: false, error: error.message, count: 0 };
    }
  }

  /**
   * Đóng database connection
   */
  async close() {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }
}

// Export singleton instance
const databaseService = new DatabaseService();
export default databaseService;

