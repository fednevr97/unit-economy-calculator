// Импорт типа данных товара
import type { ProductData } from '../types/calculator';

/**
 * Функция расчета экономических показателей товара
 * @param product - Объект товара с входными параметрами
 * @returns Объект товара с рассчитанными полями
 */
export function calculateProductEconomics(product: ProductData): ProductData {
  // 1. Расчет параметров упаковки
  const packagingWeight = product.weight * (product.packagingWeightPercent / 100);
  const totalWeight = product.weight + packagingWeight;

  /* 
    Формулы:
    - Вес упаковки = Вес товара × (% упаковки / 100)
    - Общий вес = Вес товара + Вес упаковки
  */

  // 2. Расчет стоимости доставки из Китая (в рублях)
  const chinaDeliveryRub = (product.chinaDeliveryCost + product.chinaAdditionalCosts) * product.yuanRate;

  /*
    Формула:
    - Доставка из Китая в рублях = (Доставка по Китаю + Доп. расходы) × Курс юаня
  */

  // 3. Расчет стоимости доставки до Москвы (в рублях)
  const moscowDeliveryRub = totalWeight * product.moscowDeliveryRate * product.usdRate;

  /*
    Формула:
    - Доставка до Москвы = Общий вес × Тариф доставки ($/кг) × Курс доллара
  */

  // 4. Расчет затрат на покупку товара
  const purchaseCost = product.chinaPrice * product.batchSize * product.yuanRate;
  const purchaseCostPerUnit = purchaseCost / product.batchSize;

  /*
    Формулы:
    - Общая стоимость закупки = Цена в Китае × Количество × Курс юаня
    - Стоимость единицы = Общая стоимость / Количество
  */

  // 5. Расчет затрат на доставку
  const deliveryCost = chinaDeliveryRub + moscowDeliveryRub;
  const deliveryCostPerUnit = deliveryCost / product.batchSize;

  /*
    Формулы:
    - Общая стоимость доставки = Доставка из Китая + Доставка до Москвы
    - Стоимость доставки единицы = Общая доставка / Количество
  */

  // 6. Итого затрат
  const totalCost = purchaseCost + deliveryCost;
  const totalCostPerUnit = totalCost / product.batchSize;

  /*
    Формулы:
    - Общие затраты = Затраты на покупку + Затраты на доставку
    - Затраты на единицу = Общие затраты / Количество
  */

  // 7. Расчет параметров после подготовки
  const actualBatchSize = product.batchSize - product.defectRate;
  const packagingLogisticsCost = 
    product.moscowToWarehouseCost * totalWeight +
    product.additionalDeliveryCosts +
    (product.preparationCost * actualBatchSize) +
    product.sendingCost;
    
  const packagingLogisticsCostPerUnit = packagingLogisticsCost / actualBatchSize;

  /*
    Формулы:
    - Фактическое количество = Общее количество - Брак
    - Затраты на упаковку/логистику = 
      (Доставка до склада × Общий вес) + 
      Доп. расходы + 
      (Подготовка единицы × Фактическое количество) + 
      Отправка на маркетплейс
    - Затраты на единицу = Общие затраты / Фактическое количество
  */

  // 8. Полная себестоимость
  const totalCostWithPackaging = totalCost + packagingLogisticsCost;
  const totalUnitCost = totalCostWithPackaging / actualBatchSize;

  /*
    Формулы:
    - Полная себестоимость партии = Общие затраты + Затраты на упаковку/логистику
    - Себестоимость единицы = Полная себестоимость / Фактическое количество
  */

  // Возвращаем обновленный объект товара со всеми расчетными полями
  return {
    ...product, // Копируем все исходные поля
    // Добавляем рассчитанные поля:
    packagingWeight,
    totalWeight,
    chinaDeliveryRub,
    moscowDeliveryRub,
    purchaseCost,
    purchaseCostPerUnit,
    deliveryCost,
    deliveryCostPerUnit,
    totalCost,
    totalCostPerUnit,
    actualBatchSize,
    packagingLogisticsCost,
    packagingLogisticsCostPerUnit,
    totalCostWithPackaging,
    totalUnitCost,
  };
}

/**
 * Функция округления чисел
 * @param value - Число для округления
 * @param decimals - Количество знаков после запятой (по умолчанию 2)
 * @returns Округленное число
 */
export function round(value: number, decimals = 2): number {
  return Number(Math.round(Number(value + 'e' + decimals)) + 'e-' + decimals);
  /*
    Метод:
    1. Умножаем число на 10^decimals (сдвигаем запятую вправо)
    2. Округляем до целого
    3. Делим на 10^decimals (сдвигаем запятую обратно)
    Пример: round(123.4567, 2) → 123.46
  */
}