import AsyncStorage from '@react-native-async-storage/async-storage';

// Function to save a value to AsyncStorage
export const setStorageValue = async (key: string, value: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.error(`Error saving data for key ${key}:`, error);
  }
};

// Function to retrieve a value from AsyncStorage
export const getStorageValue = async (key: string): Promise<string | null> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value;
  } catch (error) {
    console.error(`Error retrieving data for key ${key}:`, error);
    return null;
  }
};

// Function to remove a specific value from AsyncStorage
export const removeStorageValue = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing data for key ${key}:`, error);
  }
};

// Function to clear all values from AsyncStorage
export const clearAllStorage = async (): Promise<void> => {
  try {
    await AsyncStorage.clear();
    console.log('All AsyncStorage data cleared!');
  } catch (error) {
    console.error('Error clearing AsyncStorage:', error);
  }
};
