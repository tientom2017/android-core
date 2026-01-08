import CRUDService from './crudService';

/**
 * Item Service - Ví dụ về cách sử dụng CRUDService
 * 
 * Để tạo service mới cho bảng khác:
 * 1. Import CRUDService
 * 2. Định nghĩa schema cho bảng
 * 3. Tạo instance của CRUDService với tableName và schema
 * 4. Export service
 */

// Định nghĩa schema cho bảng items
const itemSchema = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  title: 'TEXT NOT NULL',
  description: 'TEXT',
  created_at: 'TEXT',
  updated_at: 'TEXT',
};

// Tạo service instance
const itemService = new CRUDService('items', itemSchema, ['id']);

export default itemService;

