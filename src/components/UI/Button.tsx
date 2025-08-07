// Импорт React и стилей
import React from 'react';
import styles from './Button.module.css';

// Интерфейс пропсов компонента
interface ButtonProps {
  children: React.ReactNode;    // Содержимое кнопки (текст/иконки)
  onClick: () => void;         // Обработчик клика
  variant?: 'primary' | 'outlined'; // Тип кнопки (по умолчанию 'primary')
  className?: string;          // Дополнительные CSS-классы
  size?: 'small' | 'medium';   // Размер кнопки (по умолчанию 'medium')
}

/**
 * Универсальный компонент кнопки
 * Особенности:
 * - Поддерживает два стиля (primary и outlined)
 * - Имеет два размера (medium и small)
 * - Принимает любые дочерние элементы
 * - Обеспечивает единообразный UX
 */
export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',  // Значение по умолчанию для variant
  className = '',       // Значение по умолчанию для className
  size = 'medium'       // Значение по умолчанию для size
}) => {
  /**
   * Формирование класса кнопки:
   * 1. Базовый стиль button
   * 2. Стиль variant (primary/outlined)
   * 3. Размер small (если выбран)
   * 4. Дополнительные классы из props
   */
  const buttonClasses = [
    styles.button,
    styles[variant],
    size === 'small' ? styles.small : '',
    className
  ].filter(Boolean).join(' ');  // Удаляем пустые строки и соединяем

  return (
    <button
      className={buttonClasses}  // Применяем сформированные классы
      onClick={onClick}          // Обработчик клика
    >
      {children}               {/* Вложенное содержимое */}
    </button>
  );
};