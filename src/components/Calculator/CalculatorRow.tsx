// Импорт необходимых зависимостей
import React from 'react';
// Компонент для ввода чисел
import { NumberInput } from '../UI/NumberInput';
// Стили из CSS-модуля
import styles from './styles.module.css';
// Валидаторы полей
import { FIELD_VALIDATORS } from '../../utils/validation';

// Интерфейс пропсов компонента
interface CalculatorRowProps {
    label: string;         // Текст метки поля
    value: number;         // Числовое значение
    onChange?: (value: number) => void; // Обработчик изменения
    isEditable?: boolean;  // Флаг редактируемости поля
    unit?: string;         // Единицы измерения (опционально)
    fieldName?: string;    // Имя поля для валидации
}

/**
 * Компонент строки калькулятора
 * Обеспечивает:
 * - Отображение параметра с меткой
 * - Редактирование числовых значений
 * - Валидацию вводимых данных
 * - Отображение единиц измерения
 */
export const CalculatorRow: React.FC<CalculatorRowProps> = ({
  label,        // Получаем метку из пропсов
  value,        // Получаем значение
  onChange,     // Получаем обработчик изменений
  isEditable = false, // Значение по умолчанию для isEditable
  unit = '',    // Значение по умолчанию для unit
  fieldName     // Получаем имя поля
}) => {
  /**
   * Форматирует числовое значение для отображения
   * @param val - Число для форматирования
   * @returns Отформатированную строку с 2 знаками после запятой
   */
  const formatValue = (val: number) => {
    return val.toLocaleString('ru-RU', {
      minimumFractionDigits: 2, // Минимум 2 знака после запятой
      maximumFractionDigits: 2  // Максимум 2 знака после запятой
    });
  };

  return (
    // Контейнер строки
    <div className={styles.row}>
      {/* Блок с меткой */}
      <div className={styles.label}>{label}</div>
      
      {/* Блок со значением */}
      <div className={styles.valueContainer}>
        {isEditable ? (
          // Если поле редактируемое - показываем NumberInput
          <NumberInput
            value={value}  // Передаем текущее значение
            onChange={onChange || (() => {})} // Передаем обработчик
            className={styles.input} // CSS-класс
            // Подключаем валидатор если поле есть в FIELD_VALIDATORS
            validator={
              fieldName && fieldName in FIELD_VALIDATORS 
                ? FIELD_VALIDATORS[fieldName as keyof typeof FIELD_VALIDATORS] 
                : undefined
            }
          />
        ) : (
          // Если поле не редактируемое - показываем отформатированное значение
          <div className={styles.value}>
            {formatValue(value)}
          </div>
        )}
        
        {/* Отображаем единицы измерения если они указаны */}
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
    </div>
  );
};