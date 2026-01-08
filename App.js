import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import ItemListScreen from './components/ItemListScreen';
import ItemFormScreen from './components/ItemFormScreen';
import databaseService from './services/database';

/**
 * Base CRUD App với SQLite
 * 
 * Cấu trúc:
 * - services/database.js: Database service layer
 * - services/crudService.js: Generic CRUD service
 * - services/itemService.js: Ví dụ service cho bảng items
 * - components/ItemListScreen.js: Màn hình danh sách
 * - components/ItemFormScreen.js: Màn hình form thêm/sửa
 */

// Simple navigation state
const SCREENS = {
  LIST: 'ItemList',
  FORM: 'ItemForm',
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.LIST);
  const [screenParams, setScreenParams] = useState({});
  const focusCallbacksRef = useRef(new Set());

  // Khởi tạo database khi app start
  useEffect(() => {
    const initDatabase = async () => {
      await databaseService.init();
    };
    initDatabase();
  }, []);

  // Gọi focus callbacks khi screen thay đổi
  useEffect(() => {
    focusCallbacksRef.current.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in focus callback:', error);
      }
    });
  }, [currentScreen]);

  // Navigation helper - sử dụng useMemo để tránh tạo lại object mỗi lần render
  const navigation = useMemo(() => ({
    navigate: (screen, params = {}) => {
      setScreenParams(params);
      setCurrentScreen(screen);
    },
    goBack: () => {
      setCurrentScreen(SCREENS.LIST);
      setScreenParams({});
    },
    addListener: (event, callback) => {
      if (event === 'focus') {
        focusCallbacksRef.current.add(callback);
        // Return unsubscribe function
        return () => {
          focusCallbacksRef.current.delete(callback);
        };
      }
      return () => {};
    },
  }), []); // Không phụ thuộc vào currentScreen để object stable

  const renderScreen = () => {
    switch (currentScreen) {
      case SCREENS.LIST:
        return <ItemListScreen navigation={navigation} />;
      case SCREENS.FORM:
        return <ItemFormScreen navigation={navigation} route={{ params: screenParams }} />;
      default:
        return <ItemListScreen navigation={navigation} />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      {renderScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
});
