// Импорт типа состояния калькулятора
import type { CalculatorState } from '../types/calculator';

// Ключ для хранения данных в localStorage
const STORAGE_KEY = 'unit_economics_calculator';

/**
 * Сервис для работы с localStorage
 * Инкапсулирует все операции с локальным хранилищем:
 * - Сохранение состояния с обработкой ошибок
 * - Загрузка состояния
 * - Очистка хранилища
 */
export const storageService = {
  /**
   * Сохраняет состояние калькулятора в localStorage
   * @param state - Объект состояния калькулятора
   */
  saveState(state: CalculatorState) {
    try {
      // Сериализация состояния в JSON
      const serializedState = JSON.stringify(state);
      // Сохранение в localStorage под заданным ключом
      localStorage.setItem(STORAGE_KEY, serializedState);
    } catch (error) {
      // Логирование ошибки при сохранении
      console.error('Failed to save state to localStorage', error);
    }
  },

  /**
   * Загружает состояние калькулятора из localStorage
   * @returns Состояние калькулятора или undefined, если данные отсутствуют/невалидны
   */
  loadState(): CalculatorState | undefined {
    try {
      // Получение данных из localStorage
      const serializedState = localStorage.getItem(STORAGE_KEY);
      // Если данных нет - возвращаем undefined
      if (serializedState === null) return undefined;
      // Десериализация JSON
      return JSON.parse(serializedState);
    } catch (error) {
      // Логирование ошибки при загрузке
      console.error('Failed to load state from localStorage', error);
      return undefined;
    }
  },

  /**
   * Очищает сохраненное состояние калькулятора из localStorage
   */
  clearState() {
    // Удаление данных по ключу
    localStorage.removeItem(STORAGE_KEY);
  }
};