import databaseService from './database';

/**
 * Generic CRUD Service
 * Service này cung cấp các hàm CRUD cơ bản cho bất kỳ bảng nào
 */
class CRUDService {
  constructor(tableName, schema, primaryKeys = ['id']) {
    this.tableName = tableName;
    this.schema = schema;
    this.primaryKeys = primaryKeys;
    this.initialized = false;
  }

  /**
   * Khởi tạo bảng nếu chưa tồn tại
   */
  async init() {
    if (this.initialized) return true;

    // Đảm bảo database đã được khởi tạo
    if (!databaseService.db) {
      await databaseService.init();
    }

    // Tạo bảng nếu chưa tồn tại
    const result = await databaseService.createTable(
      this.tableName,
      this.schema,
      this.primaryKeys
    );

    if (result) {
      this.initialized = true;
    }

    return result;
  }

  /**
   * Lấy tất cả records
   * @param {string} orderBy - Cột để sắp xếp (ví dụ: 'created_at DESC')
   */
  async getAll(orderBy = null) {
    await this.init();
    return await databaseService.getAll(this.tableName, orderBy);
  }

  /**
   * Lấy record theo ID
   * @param {number|string} id - ID của record
   * @param {string} idColumn - Tên cột ID (mặc định: 'id')
   */
  async getById(id, idColumn = 'id') {
    await this.init();
    return await databaseService.getById(this.tableName, id, idColumn);
  }

  /**
   * Tìm kiếm records với điều kiện
   * @param {Object} conditions - Object chứa điều kiện tìm kiếm {column: value}
   * @param {string} orderBy - Cột để sắp xếp
   * @param {number} limit - Giới hạn số lượng kết quả
   */
  async find(conditions = {}, orderBy = null, limit = null) {
    await this.init();
    return await databaseService.find(this.tableName, conditions, orderBy, limit);
  }

  /**
   * Tạo record mới
   * @param {Object} data - Object chứa dữ liệu cần insert
   */
  async create(data) {
    await this.init();
    
    // Tự động thêm timestamps nếu có cột created_at
    if (this.schema.created_at && !data.created_at) {
      data.created_at = new Date().toISOString();
    }
    if (this.schema.updated_at && !data.updated_at) {
      data.updated_at = new Date().toISOString();
    }

    return await databaseService.insert(this.tableName, data);
  }

  /**
   * Cập nhật record
   * @param {number|string} id - ID của record cần update
   * @param {Object} data - Object chứa dữ liệu cần update
   * @param {string} idColumn - Tên cột ID (mặc định: 'id')
   */
  async update(id, data, idColumn = 'id') {
    await this.init();
    
    // Tự động cập nhật updated_at nếu có
    if (this.schema.updated_at) {
      data.updated_at = new Date().toISOString();
    }

    return await databaseService.update(this.tableName, id, data, idColumn);
  }

  /**
   * Xóa record
   * @param {number|string} id - ID của record cần xóa
   * @param {string} idColumn - Tên cột ID (mặc định: 'id')
   */
  async delete(id, idColumn = 'id') {
    await this.init();
    return await databaseService.delete(this.tableName, id, idColumn);
  }

  /**
   * Đếm số records
   * @param {Object} conditions - Điều kiện đếm (optional)
   */
  async count(conditions = {}) {
    await this.init();
    return await databaseService.count(this.tableName, conditions);
  }

  /**
   * Xóa tất cả records (giữ lại bảng)
   */
  async deleteAll() {
    await this.init();
    return await databaseService.executeQuery(`DELETE FROM ${this.tableName}`);
  }

  /**
   * Thực thi query tùy chỉnh
   * @param {string} query - SQL query
   * @param {Array} params - Parameters cho query
   */
  async executeQuery(query, params = []) {
    await this.init();
    return await databaseService.executeQuery(query, params);
  }
}

export default CRUDService;

