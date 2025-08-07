// Импорт необходимых зависимостей
import { useEffect, useReducer } from 'react';
import { storageService } from '../services/localStorage';
import type { CalculatorState, ProductData } from '../types/calculator';
import { calculateProductEconomics } from '../utils/calculations';
import { FIELD_VALIDATORS } from '../utils/validation';

/**
 * Функция debounce для оптимизации частых вызовов
 * @param fn - Функция для выполнения
 * @param delay - Задержка в миллисекундах
 * @returns Задержанную версию функции
 */
const debounce = <T extends (...args: unknown[]) => unknown>(fn: T, delay: number) => {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer); // Сбрасываем предыдущий таймер
    timer = setTimeout(() => fn(...args), delay); // Устанавливаем новый таймер
  };
};

/**
 * Проверка валидности состояния, загруженного из localStorage
 * @param state - Проверяемое состояние
 * @returns true если состояние валидно
 */
const validateLoadedState = (state: unknown): state is CalculatorState => {
  return !!(
    state && // Проверка на null/undefined
    typeof state === 'object' && // Должен быть объектом
    state !== null && // Дополнительная проверка на null
    'products' in state && // Должен содержать products
    Array.isArray((state as CalculatorState).products) && // products должен быть массивом
    (state as CalculatorState).products.every(product => product.id && product.name) && // Проверка каждого товара
    'nextProductId' in state && // Должен содержать nextProductId
    typeof (state as CalculatorState).nextProductId === 'number' // nextProductId должен быть числом
  );
};

/**
 * Создание товара с значениями по умолчанию
 * @returns Объект с дефолтными значениями товара
 */
const createDefaultProduct = (): Partial<ProductData> => ({
  // Основные параметры ценообразования
  wbPrice: 0,                 // Цена на Wildberries
  ozonPrice: 0,               // Цена на Ozon
  
  // Параметры закупки из Китая
  chinaPrice: 0,              // Цена в Китае
  batchSize: 1,               // Размер партии
  weight: 0.1,                // Вес единицы товара (кг)
  packagingWeightPercent: 10, // Процент упаковки от веса
  
  // Курсы валют
  yuanRate: 12.5,             // Курс юаня
  usdRate: 82,                // Курс доллара
  
  // Финансовые параметры
  commission: 5,              // Комиссия (%)
  chinaDeliveryCost: 0,       // Доставка до склада в Китае (юани)
  chinaAdditionalCosts: 0,    // Дополнительные расходы по Китаю (юани)
  
  // Логистические параметры
  moscowDeliveryRate: 0,      // Тариф доставки до Москвы ($/кг)
  moscowToWarehouseCost: 0,   // Доставка из Москвы на склад (руб)
  additionalDeliveryCosts: 0, // Доп. транспортные расходы (руб)
  
  // Параметры подготовки товара
  defectRate: 0,              // Процент брака (%)
  preparationCost: 0,         // Стоимость подготовки единицы (руб)
  sendingCost: 0,             // Стоимость отправки на маркетплейс (руб)
  
  // Параметры продаж
  deliveryToCustomer: 0,      // Стоимость доставки до клиента (руб)
  returnCost: 0,              // Стоимость возврата невыкупленного (руб)
  buyoutPercent: 100,         // Процент выкупа (%)
  sellingCommission: 0,       // Комиссия площадки за продажу (%)
  
  // Дополнительные параметры
  tkCostPer: 0,               // Стоимость транспортной компании за единицу
  productAcceptance: 0,       // Стоимость приемки товара (руб)
  storage: 0                  // Стоимость хранения (руб/мес)
});

/**
 * Начальное состояние калькулятора
 * Содержит:
 * - Пример товара "Венчик красный" с предзаполненными данными
 * - Пустой список свернутых блоков
 * - Счетчик для ID новых товаров
 * - Начальные курсы валют
 */
const initialState: CalculatorState = {
  products: [
    calculateProductEconomics({
      ...createDefaultProduct(),
      id: '1',
      name: 'Венчик красный',
      chinaPrice: 15,       // Цена закупки в юанях
      batchSize: 200,       // Количество в партии
      weight: 0.3,          // Вес единицы товара
      wbPrice: 500,         // Примерная цена на WB
      ozonPrice: 480,       // Примерная цена на Ozon
      commission: 5,        // Комиссия
      chinaDeliveryCost: 10, // Доставка по Китаю
      moscowDeliveryRate: 1.5, // Тариф до Москвы
      buyoutPercent: 85,    // Процент выкупа
      sellingCommission: 15 // Комиссия площадки
    } as ProductData)
  ],
  collapsedBlocks: [],     // Идентификаторы свернутых блоков
  nextProductId: 2,        // Следующий ID для новых товаров
  currencyRates: {         // Текущие курсы валют
    yuan: 12.5,            // Курс юаня к рублю
    usd: 82                // Курс доллара к рублю
  }
};

/**
 * Типы действий (actions) для reducer
 * Каждое действие содержит type и payload с необходимыми данными
 */
type CalculatorAction =
  | { type: 'UPDATE_FIELD'; payload: { id: string; field: keyof ProductData; value: unknown } }
  | { type: 'TOGGLE_BLOCK'; payload: string }
  | { type: 'RECALCULATE'; payload: { id: string } }
  | { type: 'RESET' }
  | { type: 'ADD_PRODUCT'; payload: { template?: Partial<ProductData> } }
  | { type: 'REMOVE_PRODUCT'; payload: { id: string } }
  | { type: 'CLONE_PRODUCT'; payload: { id: string } }
  | { type: 'UPDATE_CURRENCY_RATES'; payload: { yuan: number; usd: number } };

/**
 * Основной reducer для управления состоянием
 * @param state - Текущее состояние
 * @param action - Действие для изменения состояния
 * @returns Новое состояние
 */
function reducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    // Обновление поля товара
    case 'UPDATE_FIELD':
      return {
        ...state,
        products: state.products.map(product => {
          if (product.id === action.payload.id) {
            // Создаем обновленную копию товара и пересчитываем экономику
            const updatedProduct = {
              ...product,
              [action.payload.field]: action.payload.value
            } as ProductData;
            return calculateProductEconomics(updatedProduct);
          }
          return product;
        })
      };

    // Переключение состояния блока (свернуть/развернуть)
    case 'TOGGLE_BLOCK':
      return {
        ...state,
        collapsedBlocks: state.collapsedBlocks.includes(action.payload)
          ? state.collapsedBlocks.filter(id => id !== action.payload) // Удаляем если есть
          : [...state.collapsedBlocks, action.payload] // Добавляем если нет
      };

    // Перерасчет экономики товара
    case 'RECALCULATE':
      return {
        ...state,
        products: state.products.map(product => {
          if (product.id === action.payload.id) {
            return calculateProductEconomics(product);
          }
          return product;
        })
      };

    // Сброс к начальному состоянию
    case 'RESET':
      storageService.clearState(); // Очищаем localStorage
      return initialState; // Возвращаем начальное состояние

    // Добавление нового товара
    case 'ADD_PRODUCT': {
      const newId = state.nextProductId.toString();
      const newProduct = {
        ...createDefaultProduct(), // Базовые значения
        ...action.payload.template, // Переопределенные значения
        id: newId, // Уникальный ID
        name: `Товар ${newId}` // Имя по умолчанию
      } as ProductData;
      return {
        ...state,
        products: [...state.products, calculateProductEconomics(newProduct)], // Добавляем новый товар
        nextProductId: state.nextProductId + 1 // Увеличиваем счетчик ID
      };
    }

    // Удаление товара
    case 'REMOVE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload.id) // Фильтруем массив
      };

    // Клонирование товара
    case 'CLONE_PRODUCT': {
      const original = state.products.find(p => p.id === action.payload.id);
      if (!original) return state; // Если товар не найден, возвращаем текущее состояние
      
      const cloneId = state.nextProductId.toString();
      return {
        ...state,
        products: [
          ...state.products,
          {
            ...original, // Копируем все свойства оригинала
            id: cloneId, // Новый ID
            name: `${original.name} (копия)` // Обновляем имя
          }
        ],
        nextProductId: state.nextProductId + 1 // Увеличиваем счетчик ID
      };
    }

    // Обновление курсов валют
    case 'UPDATE_CURRENCY_RATES':
      return {
        ...state,
        currencyRates: action.payload, // Обновляем курсы
        products: state.products.map(product => {
          const updatedProduct = {
            ...product,
            yuanRate: action.payload.yuan, // Новый курс юаня
            usdRate: action.payload.usd // Новый курс доллара
          };
          return calculateProductEconomics(updatedProduct); // Пересчитываем для всех товаров
        })
      };

    // По умолчанию возвращаем текущее состояние
    default:
      return state;
  }
}

/**
 * Главный хук калькулятора
 * Управляет состоянием приложения и предоставляет методы для работы с ним
 */
export function useCalculator() {
  // Инициализация reducer с возможностью загрузки из localStorage
  const [state, dispatch] = useReducer(reducer, initialState, () => {
    const loadedState = storageService.loadState(); // Пытаемся загрузить из localStorage
    return validateLoadedState(loadedState) ? loadedState : initialState; // Проверяем валидность
  });

  // Автоматическое сохранение состояния в localStorage с debounce
  useEffect(() => {
    const debouncedSave = debounce(() => {
      storageService.saveState(state);
    }, 500); // Задержка 500мс
    debouncedSave();
  }, [state]);

  /**
   * Обновление поля товара с валидацией
   * @param id - ID товара
   * @param field - Поле для обновления
   * @param value - Новое значение
   */
  const updateField = (id: string, field: keyof ProductData, value: unknown) => {
    if (typeof value === 'number' && field in FIELD_VALIDATORS) {
      const validator = FIELD_VALIDATORS[field as keyof typeof FIELD_VALIDATORS];
      if (validator) {
        const error = validator(value); // Проверяем валидность
        if (error) {
          console.warn(`Ошибка валидации поля ${String(field)}: ${error}`);
          return; // Прерываем если есть ошибка
        }
      }
    }
    dispatch({ type: 'UPDATE_FIELD', payload: { id, field, value } });
  };

  // Методы для работы с состоянием
  const toggleBlock = (blockId: string) => dispatch({ type: 'TOGGLE_BLOCK', payload: blockId });
  const recalculate = (id: string) => dispatch({ type: 'RECALCULATE', payload: { id } });
  const addProduct = (template?: Partial<ProductData>) => dispatch({ type: 'ADD_PRODUCT', payload: { template } });
  const removeProduct = (id: string) => dispatch({ type: 'REMOVE_PRODUCT', payload: { id } });
  const cloneProduct = (id: string) => dispatch({ type: 'CLONE_PRODUCT', payload: { id } });
  const updateCurrencyRates = (yuan: number, usd: number) => dispatch({ type: 'UPDATE_CURRENCY_RATES', payload: { yuan, usd } });

  // Возвращаем состояние и методы для работы с ним
  return {
    state,
    actions: {
      updateField,
      toggleBlock,
      recalculate,
      resetState: () => dispatch({ type: 'RESET' }),
      addProduct,
      removeProduct,
      cloneProduct,
      updateCurrencyRates
    }
  };
}