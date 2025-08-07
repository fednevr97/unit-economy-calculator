// Импорт React как обязательной зависимости
import React from 'react';
// Импорт кастомного хука для работы с калькулятором
import { useCalculator } from '../../hooks/useCalculator';
// Компонент строки калькулятора
import { CalculatorRow } from './CalculatorRow';
// CSS-модуль для стилей
import styles from './styles.module.css';
// Компонент сводной информации
import { SummaryBlock } from './SummaryBlock';
// UI-компонент кнопки
import { Button } from '../UI/Button';
// UI-компонент текстового поля
import { Input } from '../UI/Input';
// Компонент действий с товаром
import { ProductActions } from './ProductActions';

/**
 * Главный компонент калькулятора
 * Обрабатывает: 
 * - Ввод параметров товаров
 * - Управление списком товаров
 * - Отображение экономических показателей
 */
export const Calculator: React.FC = () => {
  // Получаем состояние и методы управления из хука
  const { state, actions } = useCalculator();
  
  // Конфигурация групп полей ввода
  const fieldGroups = [
    {
      id: 'prices', // Уникальный идентификатор группы
      title: 'Цены', // Заголовок группы
      fields: [ // Список полей группы
        'myPrice',    // Поле "Моя цена"
        'wbPrice',    // Поле "Цена на WB"
        'ozonPrice',  // Поле "Цена на Ozon"
        'tkCostPer'   // Поле "Стоимость ТК за ед."
      ]
    },
    {
      id: 'china-params',
      title: 'Параметры из Китая',
      fields: [
        'chinaPrice',           // Цена закупки в Китае
        'batchSize',            // Размер партии
        'weight',               // Вес единицы товара
        'packagingWeightPercent'// Процент упаковки от веса
      ]
    },
    {
      id: 'currency-rates',
      title: 'Курсы валют',
      fields: [
        'yuanRate', // Курс юаня к рублю
        'usdRate'   // Курс доллара к рублю
      ]
    },
    {
      id: 'financial-params',
      title: 'Финансовые параметры',
      fields: [
        'commission',          // Комиссия (%)
        'chinaDeliveryCost',   // Стоимость доставки из Китая
        'chinaAdditionalCosts'// Доп. расходы по Китаю
      ]
    },
    {
      id: 'logistics',
      title: 'Логистика',
      fields: [
        'moscowDeliveryRate',     // Тариф до Москвы ($/кг)
        'moscowToWarehouseCost',  // Доставка до склада (руб)
        'additionalDeliveryCosts' // Доп. логистические расходы
      ]
    },
    {
      id: 'preparation',
      title: 'Подготовка товара',
      fields: [
        'defectRate',      // Процент брака (шт)
        'preparationCost', // Стоимость подготовки (руб/шт)
        'sendingCost'      // Стоимость отправки (руб)
      ]
    },
    {
      id: 'sales-params',
      title: 'Параметры продаж',
      fields: [
        'deliveryToCustomer', // Доставка до клиента (руб)
        'returnCost',         // Стоимость возврата (руб)
        'buyoutPercent',      // Процент выкупа (%)
        'sellingCommission',  // Комиссия площадки (%)
        'productAcceptance',  // Стоимость приемки (руб)
        'storage'             // Стоимость хранения (руб)
      ]
    }
  ];

  return (
    <div className={styles.header}>
      {/* Основной заголовок калькулятора */}
      <h2>Калькулятор unit-экономики</h2>
      
      {/* Блок управления */}
      <div className={styles.controls}>
        {/* Группа управления курсами валют */}
        <div className={styles.currencyControls}>
          {/* Поле ввода курса юаня */}
          <label>
            Курс юаня:
            <input 
              type="number"         // Тип поля - число
              value={state.currencyRates.yuan} // Текущее значение
              onChange={(e) => actions.updateCurrencyRates(
                parseFloat(e.target.value), // Новый курс юаня
                state.currencyRates.usd    // Текущий курс доллара
              )}
              step="0.1" // Шаг изменения
            />
          </label>

          {/* Поле ввода курса доллара */}
          <label>
            Курс доллара:
            <input 
              type="number"
              value={state.currencyRates.usd}
              onChange={(e) => actions.updateCurrencyRates(
                state.currencyRates.yuan,
                parseFloat(e.target.value) // Новый курс доллара
              )}
              step="0.1"
            />
          </label>
        </div>

        {/* Кнопка сброса данных */}
        <Button 
          onClick={() => actions.resetState()} // Обработчик сброса
          variant="outlined" // Стиль кнопки
          className={styles.resetButton}
        >      
          Сбросить данные
        </Button>
      </div>

      {/* Список товаров */}
      <div className={styles.productsList}>
        {state.products.map(product => (
          <div key={product.id} className={styles.productCard}>
            {/* Поле ввода названия товара */}
            <div className={styles.productNameSection}>
              <Input
                value={product.name || ''}
                onChange={(value) => actions.updateField(product.id, 'name', value)}
                placeholder="Введите название товара"
                label="Название товара"
                className={styles.productNameInput}
              />
            </div>
            
            {/* Блок с итоговой информацией */}
            <SummaryBlock
              product={product} // Данные товара
              isExpanded={!state.collapsedBlocks.includes(`summary-${product.id}`)} // Флаг раскрытия
              onToggle={() => actions.toggleBlock(`summary-${product.id}`)} // Обработчик
            />
            
            {/* Блок действий с товаром */}
            <ProductActions
              productId={product.id}
              onAdd={() => actions.addProduct()} // Добавление нового
              onRemove={() => actions.removeProduct(product.id)} // Удаление
              onClone={() => actions.cloneProduct(product.id)} // Клонирование
              isLastProduct={state.products.length === 1} // Флаг последнего
            />
            
            {/* Группы полей ввода */}
            {fieldGroups.map(group => (
              <div key={`${product.id}-${group.id}`} className={styles.fieldGroup}>
                {/* Заголовок группы с возможностью сворачивания */}
                <div 
                  className={styles.groupHeader}
                  onClick={() => actions.toggleBlock(`${product.id}-${group.id}`)}
                >
                  <h4>{group.title}</h4>
                  {/* Иконка свернуть/развернуть */}
                  <span className={styles.toggleIcon}>
                    {state.collapsedBlocks.includes(`${product.id}-${group.id}`) ? '+' : '-'}
                  </span>
                </div>
                
                {/* Поля группы (если не свернуто) */}
                {!state.collapsedBlocks.includes(`${product.id}-${group.id}`) && (
                  <div className={styles.groupFields}>
                    {group.fields.map(field => (
                      <CalculatorRow
                        key={`${product.id}-${field}`}
                        label={getFieldLabel(field)} // Человекочитаемое название
                        value={(product[field as keyof typeof product] as number) ?? 0} // Текущее значение с fallback
                        onChange={(value) => actions.updateField(
                          product.id, 
                          field as keyof typeof product, 
                          value
                        )} // Обработчик изменения
                        isEditable={isFieldEditable(field)} // Разрешение редактирования
                        unit={getFieldUnit(field)} // Единицы измерения
                        fieldName={field} // Техническое имя поля
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// Полное соответствие технических имен и отображаемых названий
function getFieldLabel(field: string): string {
  const labels: Record<string, string> = {
    myPrice: 'Моя цена',
    wbPrice: 'Цена на WB',
    ozonPrice: 'Цена на Ozon',
    tkCostPer: 'Стоимость ТК за ед.',
    chinaPrice: 'Цена в Китае',
    batchSize: 'Размер партии',
    weight: 'Вес товара',
    packagingWeightPercent: '% упаковки',
    yuanRate: 'Курс юаня',
    usdRate: 'Курс доллара',
    commission: 'Комиссия',
    chinaDeliveryCost: 'Доставка из Китая',
    chinaAdditionalCosts: 'Доп. расходы по Китаю',
    moscowDeliveryRate: 'Тариф доставки до Москвы',
    moscowToWarehouseCost: 'Доставка на склад',
    additionalDeliveryCosts: 'Доп. расходы по доставке',
    defectRate: 'Процент брака',
    preparationCost: 'Подготовка товара',
    sendingCost: 'Отправка на маркетплейс',
    deliveryToCustomer: 'Доставка до клиента',
    returnCost: 'Возврат товара',
    buyoutPercent: 'Процент выкупа',
    sellingCommission: 'Комиссия за продажу',
    productAcceptance: 'Приемка товара',
    storage: 'Хранение'
  };
  return labels[field] || field;
}

// Список вычисляемых (нередактируемых) полей
function isFieldEditable(field: string): boolean {
  const calculatedFields = [
    'packagingWeight',
    'totalWeight',
    'chinaDeliveryRub',
    'moscowDeliveryRub',
    'purchaseCost',
    'purchaseCostPerUnit',
    'deliveryCost',
    'deliveryCostPerUnit',
    'totalCost',
    'totalCostPerUnit',
    'actualBatchSize',
    'packagingLogisticsCost',
    'packagingLogisticsCostPerUnit',
    'totalCostWithPackaging',
    'totalUnitCost'
  ];
  return !calculatedFields.includes(field);
}

// Полное соответствие полей и их единиц измерения
function getFieldUnit(field: string): string {
  const units: Record<string, string> = {
    chinaPrice: 'юаней',
    batchSize: 'шт',
    weight: 'кг',
    packagingWeightPercent: '%',
    commission: '%',
    chinaDeliveryCost: 'юаней',
    chinaAdditionalCosts: 'юаней',
    moscowDeliveryRate: '$ за кг',
    moscowToWarehouseCost: 'руб',
    additionalDeliveryCosts: 'руб',
    defectRate: 'шт',
    preparationCost: 'руб/шт',
    sendingCost: 'руб',
    deliveryToCustomer: 'руб',
    returnCost: 'руб',
    buyoutPercent: '%',
    sellingCommission: '%',
    wbPrice: 'руб',
    ozonPrice: 'руб',
    myPrice: 'руб',
    tkCostPer: 'руб',
    productAcceptance: 'руб',
    storage: 'руб'
  };
  return units[field] || '';
}