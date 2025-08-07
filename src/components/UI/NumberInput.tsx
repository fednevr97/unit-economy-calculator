// Импорт необходимых зависимостей
import React, { useState } from 'react';
import type { ChangeEvent } from 'react';
import styles from './NumberInput.module.css';

// Интерфейс пропсов компонента
interface NumberInputProps {
    value: number | undefined;         // Текущее значение (может быть undefined)
    onChange: (value: number) => void; // Обработчик изменения
    className?: string;                // Дополнительные CSS-классы
    step?: number;                     // Шаг изменения (по умолчанию 0.01)
    min?: number;                      // Минимальное значение
    max?: number;                      // Максимальное значение
    validator?: (value: number) => string | null; // Функция валидации
}

/**
 * Компонент для ввода числовых значений
 * Особенности:
 * - Поддержка дробных чисел с заданным шагом
 * - Валидация минимального/максимального значения
 * - Кастомная валидация через validator
 * - Обработка пустого ввода
 */
export const NumberInput: React.FC<NumberInputProps> = ({
    value,
    onChange,
    className = '',
    step = 0.01,
    min = 0,
    max,
    validator
}) => {
    // Состояние для хранения ошибки валидации
    const [error, setError] = useState<string | null>(null);

    /**
     * Обработчик изменения значения
     * @param e - Событие изменения input
     */
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        // Обработка пустого значения
        if (inputValue === '') {
            onChange(0);
            setError(null);
            return;
        }

        const numberValue = parseFloat(inputValue);

        // Проверка на число
        if (isNaN(numberValue)) {
            setError('Должно быть числом');
            return;
        }

        // Проверка минимального значения
        if (numberValue < min) {
            setError(`Минимум ${min}`);
            return;
        }

        // Проверка максимального значения
        if (max !== undefined && numberValue > max) {
            setError(`Максимум ${max}`);
            return;
        }

        // Кастомная валидация
        if (validator) {
            const validationError = validator(numberValue);
            if (validationError) {
                setError(validationError);
                return;
            }
        }

        // Если все проверки пройдены
        setError(null);
        onChange(numberValue);
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <input
                type="number"             // Тип поля - число
                value={value === 0 ? '' : (value?.toString() || '')} // Пустая строка для 0 или undefined
                onChange={handleChange}    // Обработчик изменения
                step={step}               // Шаг изменения
                min={min}                 // Минимальное значение
                max={max}                 // Максимальное значение
                onFocus={(e) => e.target.select()} // Выделение текста при фокусе
                className={`${styles.input} ${error ? styles.error : ''}`} // Классы с учетом ошибки
            />
            {/* Отображение ошибки, если есть */}
            {error && <div className={styles.errorMessage}>{error}</div>}
        </div>
    );
};