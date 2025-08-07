// Импорт React и необходимых зависимостей
import React from 'react';
// Импорт компонента кнопки
import { Button } from '../UI/Button';
// Импорт стилей из CSS-модуля
import styles from './styles.module.css';

// Интерфейс для пропсов компонента
interface ProductActionsProps {
  productId: string;    // ID товара (не используется в компоненте, но принимается)
  onAdd: () => void;    // Колбэк добавления нового товара
  onRemove: () => void; // Колбэк удаления товара
  onClone: () => void;  // Колбэк клонирования товара
  isLastProduct: boolean; // Флаг, является ли товар последним в списке
}

/**
 * Компонент действий с товаром
 * Отвечает за:
 * - Клонирование текущего товара
 * - Удаление товара (с подтверждением)
 * - Добавление нового товара
 * - Блокировку удаления последнего товара
 */
export const ProductActions: React.FC<ProductActionsProps> = ({
  onAdd,           // Деструктуризация пропсов
  onRemove,
  onClone,
  isLastProduct    // Получаем флаг последнего товара
}) => {
  /**
   * Обработчик удаления товара
   * Показывает диалог подтверждения перед удалением
   */
  const handleRemove = () => {
    // Показываем подтверждающий диалог
    if (window.confirm('Удалить этот товар? Все данные будут потеряны.')) {
      onRemove(); // Вызываем колбэк только после подтверждения
    }
  };

  return (
    // Контейнер для кнопок действий
    <div className={styles.actionsContainer}>
      {/* Кнопка клонирования товара */}
      <Button 
        variant="outlined"  // Стиль кнопки - контурный
        onClick={onClone}   // Обработчик клонирования
        size="small"        // Размер кнопки - маленький
      >
        Клонировать
      </Button>
      
      {/* Кнопка удаления товара (не отображается для последнего товара) */}
      {!isLastProduct && ( // Условный рендеринг
        <Button 
          variant="outlined" 
          onClick={handleRemove} // Обработчик с подтверждением
          size="small"
          className={styles.dangerButton} // Специальный стиль для опасного действия
        >
          Удалить
        </Button>
      )}
      
      {/* Кнопка добавления нового товара */}
      <Button 
        variant="outlined" 
        onClick={onAdd}  // Обработчик добавления
        size="small"
      >
        + Добавить товар
      </Button>
    </div>
  );
};