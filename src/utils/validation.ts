/**
 * Базовая функция валидации числовых значений
 * @param value - Проверяемое значение
 * @param min - Минимальное допустимое значение (опционально)
 * @param max - Максимальное допустимое значение (опционально)
 * @returns Сообщение об ошибке или null если значение корректно
 */
export const validateNumber = (
  value: number,
  min?: number,
  max?: number
): string | null => {
  // Проверка на NaN (Not a Number)
  if (isNaN(value)) return 'Должно быть числом';
  
  // Проверка минимального значения
  if (min !== undefined && value < min) return `Не менее ${min}`;
  
  // Проверка максимального значения
  if (max !== undefined && value > max) return `Не более ${max}`;
  
  // Если все проверки пройдены
  return null;
};

/**
* Специализированная валидация для процентных значений
* Проценты должны быть в диапазоне от 0 до 100
*/
export const validatePercent = (value: number): string | null => {
  return validateNumber(value, 0, 100);
};

/**
* Валидация веса товара
* Вес должен быть положительным числом (минимум 0.001 кг = 1 грамм)
*/
export const validateWeight = (value: number): string | null => {
  return validateNumber(value, 0.001);
};

/**
* Валидация ценовых значений
* Цена должна быть положительной (минимум 0.01 = 1 копейка)
*/
export const validatePrice = (value: number): string | null => {
  return validateNumber(value, 0.01);
};

/**
* Объект с валидаторами для каждого поля продукта
* Ключи - названия полей, значения - соответствующие функции валидации
*/
export const FIELD_VALIDATORS: Record<string, (value: number) => string | null> = {
  // Цена в Китае (минимум 0.01)
  chinaPrice: validatePrice,
  
  // Размер партии (минимум 1 штука)
  batchSize: (v) => validateNumber(v, 1),
  
  // Вес товара (минимум 0.001 кг)
  weight: validateWeight,
  
  // Процент упаковки (0-100%)
  packagingWeightPercent: validatePercent,
  
  // Комиссия (0-100%)
  commission: validatePercent,
  
  // Стоимость доставки по Китаю (минимум 0.01)
  chinaDeliveryCost: validatePrice,
  
  // Доп. расходы по Китаю (минимум 0.01)
  chinaAdditionalCosts: validatePrice,
  
  // Тариф доставки до Москвы (минимум 0.01)
  moscowDeliveryRate: validatePrice,
  
  // Доставка до склада (минимум 0.01)
  moscowToWarehouseCost: validatePrice,
  
  // Доп. транспортные расходы (минимум 0.01)
  additionalDeliveryCosts: validatePrice,
  
  // Процент брака (0-100%)
  defectRate: validatePercent,
  
  // Стоимость подготовки (минимум 0.01)
  preparationCost: validatePrice,
  
  // Стоимость отправки (минимум 0.01)
  sendingCost: validatePrice,
  
  // Доставка до клиента (минимум 0.01)
  deliveryToCustomer: validatePrice,
  
  // Стоимость возврата (минимум 0.01)
  returnCost: validatePrice,
  
  // Процент выкупа (0-100%)
  buyoutPercent: validatePercent,
  
  // Комиссия за продажу (0-100%)
  sellingCommission: validatePercent,
  
  // Цена на WB (минимум 0.01)
  wbPrice: validatePrice,
  
  // Цена на Ozon (минимум 0.01)
  ozonPrice: validatePrice,
  
  // Моя цена (минимум 0.01)
  myPrice: validatePrice
};