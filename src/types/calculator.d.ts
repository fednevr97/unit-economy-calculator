/**
 * Базовый интерфейс для товара
 * Содержит все поля, которые вводятся пользователем
 */
interface ProductBase {
  id: string;                   // Уникальный идентификатор товара
  name: string;                 // Название товара
  
  // Основные параметры ценообразования
  myPrice?: number;             // Желаемая цена продажи
  wbPrice: number;              // Цена на Wildberries
  ozonPrice: number;            // Цена на Ozon
  
  // Параметры закупки из Китая
  chinaPrice: number;           // Цена закупки в юанях
  batchSize: number;            // Размер партии
  dimensions?: string;          // Габариты (длина×ширина×высота)
  weight: number;               // Вес единицы товара без упаковки (кг)
  packagingWeightPercent: number; // Процент веса упаковки от товара
  density?: number;             // Плотность (для расчета объемного веса)
  
  // Финансовые параметры
  commission: number;           // Комиссия (%)
  chinaDeliveryCost: number;    // Доставка до склада в Китае (юани)
  chinaAdditionalCosts: number; // Дополнительные расходы по Китаю (юани)
  
  // Курсы валют на момент расчета
  yuanRate: number;             // Курс юаня к рублю
  usdRate: number;              // Курс доллара к рублю
  
  // Логистические параметры
  moscowDeliveryRate: number;   // Тариф доставки до Москвы ($/кг)
  moscowToWarehouseCost: number; // Доставка из Москвы на склад (руб)
  additionalDeliveryCosts: number; // Доп. транспортные расходы (руб)
  
  // Параметры подготовки товара
  defectRate: number;           // Процент брака (%)
  preparationCost: number;      // Стоимость подготовки единицы (руб)
  sendingCost: number;          // Стоимость отправки на маркетплейс (руб)
  
  // Параметры продаж
  deliveryToCustomer: number;   // Стоимость доставки до клиента (руб)
  returnCost: number;           // Стоимость возврата невыкупленного (руб)
  buyoutPercent: number;        // Процент выкупа (%)
  sellingCommission: number;    // Комиссия площадки за продажу (%)
  
  // Дополнительные параметры
  tkCostPer?: number;           // Стоимость транспортной компании за единицу
  productAcceptance?: number;   // Стоимость приемки товара (руб)
  storage?: number;             // Стоимость хранения (руб/мес)
}

/**
 * Интерфейс с расчетными полями товара
 * Эти поля вычисляются на основе базовых параметров
 */
interface ProductCalculations {
  // Расчетные параметры упаковки
  packagingWeight: number;      // Вес упаковки (кг)
  totalWeight: number;          // Общий вес (товар + упаковка)
  
  // Расчетные финансовые показатели
  chinaDeliveryRub: number;     // Доставка по Китаю в рублях
  moscowDeliveryRub: number;    // Доставка до Москвы в рублях
  purchaseCost: number;         // Общие затраты на покупку партии
  purchaseCostPerUnit: number;  // Затраты на покупку единицы
  deliveryCost: number;         // Общие затраты на доставку
  deliveryCostPerUnit: number;  // Доставка единицы товара
  totalCost: number;            // Итого затрат на партию
  totalCostPerUnit: number;     // Итого затрат на единицу
  
  // Расчеты по подготовке товара
  actualBatchSize: number;      // Фактическое количество товара к продаже
  packagingLogisticsCost: number; // Затраты на упаковку и логистику
  packagingLogisticsCostPerUnit: number; // На единицу товара
  totalCostWithPackaging: number; // Полная себестоимость партии
  totalUnitCost: number;        // Полная себестоимость единицы
}

/**
 * Полный интерфейс товара
 * Объединяет пользовательские и расчетные поля
 */
export interface ProductData extends ProductBase, ProductCalculations {}

/**
 * Состояние калькулятора
 * Содержит:
 * - Список товаров
 * - Свернутые/развернутые блоки
 * - Текущие курсы валют
 * - Счетчик для генерации ID
 */
export interface CalculatorState {
  products: ProductData[];      // Массив товаров
  collapsedBlocks: string[];    // ID свернутых блоков
  currencyRates: {              // Текущие курсы валют
    yuan: number;               // Курс юаня
    usd: number;                // Курс доллара
  };
  nextProductId: number;        // Счетчик для генерации новых ID
}

/**
 * Типы действий (actions) для управления состоянием
 * Каждое действие содержит type и payload с данными
 */
export type CalculatorAction =
  | { type: 'ADD_PRODUCT'; payload: { template?: Partial<ProductData> } } // Добавление товара
  | { type: 'REMOVE_PRODUCT'; payload: { id: string } } // Удаление товара
  | { type: 'CLONE_PRODUCT'; payload: { id: string } } // Клонирование товара
  | { type: 'UPDATE_FIELD'; payload: { id: string; field: keyof ProductData; value: unknown } } // Обновление поля
  | { type: 'TOGGLE_BLOCK'; payload: string } // Переключение блока
  | { type: 'RECALCULATE'; payload: { id: string } } // Перерасчет товара
  | { type: 'UPDATE_CURRENCY_RATES'; payload: { yuan: number; usd: number } } // Обновление курсов
  | { type: 'RESET' }; // Сброс состояния

/**
 * Пропсы для компонента строки калькулятора
 */
export interface CalculatorRowProps {
  label: string;         // Название поля
  value: number;         // Текущее значение
  onChange?: (value: number) => void; // Обработчик изменения
  isEditable?: boolean;  // Редактируемое ли поле
  unit?: string;         // Единица измерения
  fieldName?: string;    // Имя поля для валидации
}