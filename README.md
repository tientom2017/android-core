# Base CRUD App với SQLite

Ứng dụng React Native base với CRUD operations và SQLite database. App này được thiết kế để làm base cho các ứng dụng nhỏ, giữ nguyên cấu hình package.json, eas.json, và app.json.

## 🎯 Tính năng

- ✅ **CRUD Operations**: Create, Read, Update, Delete với SQLite
- ✅ **Generic Database Service**: Service layer có thể tái sử dụng
- ✅ **Generic CRUD Service**: Service CRUD generic cho bất kỳ bảng nào
- ✅ **Example Screens**: Màn hình mẫu cho Item CRUD
- ✅ **SQLite Integration**: Sử dụng expo-sqlite
- ✅ **Giữ nguyên cấu hình**: package.json, eas.json, app.json không thay đổi

## 📁 Cấu trúc dự án

```
BaseCore/
├── App.js                      # Component chính với navigation
├── index.js                    # Entry point
├── package.json                # Dependencies (đã thêm expo-sqlite)
├── app.json                    # Expo configuration
├── eas.json                    # EAS Build configuration
│
├── services/
│   ├── database.js             # Database service layer (generic)
│   ├── crudService.js          # Generic CRUD service
│   └── itemService.js          # Ví dụ service cho bảng items
│
├── components/
│   ├── ItemListScreen.js       # Màn hình danh sách items
│   └── ItemFormScreen.js       # Màn hình form thêm/sửa item
│
└── assets/                     # Hình ảnh và resources
```

## 🚀 Cài đặt và Chạy

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Chạy ứng dụng

```bash
# Chạy trên Android
npm run android

# Chạy trên iOS
npm run ios

# Chạy trên Web
npm run web

# Hoặc chạy Expo
npm start
```

## 📚 Hướng dẫn sử dụng Base App

### 1. Tạo Service mới cho bảng mới

Ví dụ: Tạo service cho bảng `products`

**File: `services/productService.js`**

```javascript
import CRUDService from './crudService';

// Định nghĩa schema cho bảng products
const productSchema = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  name: 'TEXT NOT NULL',
  price: 'REAL',
  description: 'TEXT',
  category: 'TEXT',
  created_at: 'TEXT',
  updated_at: 'TEXT',
};

// Tạo service instance
const productService = new CRUDService('products', productSchema, ['id']);

export default productService;
```

### 2. Tạo màn hình List

**File: `components/ProductListScreen.js`**

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import productService from '../services/productService';

const ProductListScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
    const unsubscribe = navigation.addListener('focus', () => {
      loadProducts();
    });
    return unsubscribe;
  }, [navigation]);

  const loadProducts = async () => {
    try {
      const result = await productService.getAll('created_at DESC');
      if (result.success) {
        setProducts(result.data || []);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  // ... render logic
};

export default ProductListScreen;
```

### 3. Tạo màn hình Form

**File: `components/ProductFormScreen.js`**

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import productService from '../services/productService';

const ProductFormScreen = ({ navigation, route }) => {
  const { productId } = route.params || {};
  const isEditMode = !!productId;
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (isEditMode) {
      loadProduct();
    }
  }, [productId]);

  const loadProduct = async () => {
    const result = await productService.getById(productId);
    if (result.success && result.data) {
      setName(result.data.name || '');
      setPrice(result.data.price?.toString() || '');
      setDescription(result.data.description || '');
    }
  };

  const handleSave = async () => {
    const data = {
      name: name.trim(),
      price: parseFloat(price) || 0,
      description: description.trim(),
    };

    if (isEditMode) {
      await productService.update(productId, data);
    } else {
      await productService.create(data);
    }
    
    navigation.goBack();
  };

  // ... render logic
};

export default ProductFormScreen;
```

### 4. Thêm vào App.js

```javascript
import ProductListScreen from './components/ProductListScreen';
import ProductFormScreen from './components/ProductFormScreen';

// Thêm vào SCREENS
const SCREENS = {
  LIST: 'ItemList',
  FORM: 'ItemForm',
  PRODUCT_LIST: 'ProductList',
  PRODUCT_FORM: 'ProductForm',
};

// Thêm vào renderScreen()
case SCREENS.PRODUCT_LIST:
  return <ProductListScreen navigation={navigation} />;
case SCREENS.PRODUCT_FORM:
  return <ProductFormScreen navigation={navigation} route={{ params: screenParams }} />;
```

## 🔧 Database Service API

### DatabaseService (`services/database.js`)

#### Khởi tạo
```javascript
import databaseService from './services/database';

await databaseService.init();
```

#### Tạo bảng
```javascript
const schema = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  name: 'TEXT NOT NULL',
  email: 'TEXT',
};

await databaseService.createTable('users', schema, ['id']);
```

#### CRUD Operations
```javascript
// Insert
const result = await databaseService.insert('users', {
  name: 'John',
  email: 'john@example.com'
});

// Get all
const result = await databaseService.getAll('users', 'name ASC');

// Get by ID
const result = await databaseService.getById('users', 1);

// Find with conditions
const result = await databaseService.find('users', { name: 'John' });

// Update
const result = await databaseService.update('users', 1, { name: 'Jane' });

// Delete
const result = await databaseService.delete('users', 1);

// Count
const result = await databaseService.count('users', { name: 'John' });
```

## 🔧 CRUD Service API

### CRUDService (`services/crudService.js`)

```javascript
import CRUDService from './crudService';

const schema = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  title: 'TEXT NOT NULL',
  description: 'TEXT',
  created_at: 'TEXT',
  updated_at: 'TEXT',
};

const myService = new CRUDService('my_table', schema, ['id']);

// Tất cả methods tự động tạo bảng nếu chưa tồn tại
await myService.init();

// CRUD operations
await myService.create({ title: 'New Item', description: 'Description' });
await myService.getAll('created_at DESC');
await myService.getById(1);
await myService.find({ title: 'New Item' });
await myService.update(1, { title: 'Updated Item' });
await myService.delete(1);
await myService.count();
```

## 📝 SQLite Schema Types

Các kiểu dữ liệu SQLite hỗ trợ:

- `INTEGER`: Số nguyên
- `REAL`: Số thực
- `TEXT`: Chuỗi văn bản
- `BLOB`: Binary data
- `NULL`: Giá trị null

Ví dụ schema:
```javascript
const schema = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  name: 'TEXT NOT NULL',
  age: 'INTEGER',
  price: 'REAL',
  email: 'TEXT UNIQUE',
  created_at: 'TEXT',
  updated_at: 'TEXT',
};
```

## 🎨 Customization

### Thay đổi theme colors

Sửa trong các component:
```javascript
const styles = StyleSheet.create({
  primaryColor: '#3B82F6',  // Blue
  dangerColor: '#EF4444',   // Red
  successColor: '#10B981',  // Green
  // ...
});
```

### Thêm validation

Trong Form screen:
```javascript
const validateForm = () => {
  if (!name.trim()) {
    Alert.alert('Lỗi', 'Vui lòng nhập tên');
    return false;
  }
  if (price && isNaN(price)) {
    Alert.alert('Lỗi', 'Giá không hợp lệ');
    return false;
  }
  return true;
};
```

## 🏗️ Build và Deploy

### Build với EAS

```bash
# Cài đặt EAS CLI
npm install -g eas-cli

# Đăng nhập
eas login

# Build Android APK
eas build --platform android --profile production

# Build iOS
eas build --platform ios --profile production
```

Cấu hình build profiles trong `eas.json`:
- `development`: Development build với debug tools
- `preview`: Preview build cho testing
- `production`: Production build tối ưu
- `small`: Production build nhỏ nhất

## 📦 Dependencies

### Core
- `expo`: ~53.0.0
- `react`: 19.0.0
- `react-native`: 0.79.6
- `expo-sqlite`: ~15.0.2 (mới thêm)

### UI
- `@expo/vector-icons`: ^14.1.0
- `react-native-svg`: 15.11.2

### Khác
- `@react-native-community/datetimepicker`: 8.4.1
- `react-native-chart-kit`: ^6.12.0
- `react-native-super-grid`: ^6.0.2

## 🔍 Troubleshooting

### Lỗi database không khởi tạo

```javascript
// Đảm bảo gọi init() trước khi sử dụng
useEffect(() => {
  const init = async () => {
    await databaseService.init();
  };
  init();
}, []);
```

### Lỗi bảng không tồn tại

```javascript
// CRUDService tự động tạo bảng, nhưng có thể gọi thủ công
await myService.init();
```

### Lỗi import

```javascript
// Đảm bảo đường dẫn đúng
import databaseService from './services/database';
import CRUDService from './services/crudService';
```

## 📖 Ví dụ sử dụng

Xem các file mẫu:
- `services/itemService.js`: Ví dụ service
- `components/ItemListScreen.js`: Ví dụ màn hình list
- `components/ItemFormScreen.js`: Ví dụ màn hình form

## 🎯 Best Practices

1. **Tạo service riêng cho mỗi bảng**: Mỗi bảng nên có service riêng
2. **Sử dụng CRUDService**: Tận dụng generic service thay vì viết lại
3. **Validation**: Luôn validate dữ liệu trước khi lưu
4. **Error handling**: Xử lý lỗi đầy đủ trong try-catch
5. **Loading states**: Hiển thị loading khi đang xử lý
6. **Refresh control**: Thêm pull-to-refresh cho list screens

## 📄 License

0BSD - Xem package.json để biết thêm chi tiết.

## 🤝 Đóng góp

App này được thiết kế như một base template. Bạn có thể:
- Tạo các service mới cho bảng mới
- Tạo các màn hình mới dựa trên examples
- Customize UI/UX theo nhu cầu
- Thêm các tính năng mới

---

**Lưu ý**: App này giữ nguyên cấu hình `package.json`, `eas.json`, và `app.json` như yêu cầu. Chỉ thêm `expo-sqlite` vào dependencies.
