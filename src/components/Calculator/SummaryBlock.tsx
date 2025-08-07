// Импорт необходимых зависимостей
import React, { useState } from 'react';
import type { ProductData } from '../../types/calculator';
import { Input } from '../UI/Input';
import styles from './styles.module.css';

// Интерфейс пропсов компонента
interface SummaryBlockProps {
  product: ProductData;     // Данные товара
  isExpanded: boolean;      // Флаг раскрытого состояния
  onToggle: () => void;     // Обработчик переключения состояния
  onNameChange?: (name: string) => void; // Обработчик изменения имени
}

/**
 * Компонент сводной информации по товару
 * Основные функции:
 * - Отображает ключевые метрики profitability
 * - Позволяет раскрывать/скрывать детализацию
 * - Визуально выделяет важные показатели (маржу и ROI)
 */
export const SummaryBlock: React.FC<SummaryBlockProps> = ({ 
  product, 
  isExpanded,
  onToggle,
  onNameChange
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  // Расчет прибыли и маржинальности
  const profitWB = (product.wbPrice || 0) - (product.totalUnitCost || 0);
  const profitOzon = (product.ozonPrice || 0) - (product.totalUnitCost || 0);
  const marginWB = product.wbPrice ? (profitWB / product.wbPrice) * 100 : 0;
  const marginOzon = product.ozonPrice ? (profitOzon / product.ozonPrice) * 100 : 0;

  return (
    <div className={styles.summaryBlock}>
      {/* Заголовок блока с обработчиком клика */}
      <div className={styles.summaryHeader} onClick={onToggle}>
        {/* Название товара и иконка свернуть/развернуть */}
        <h3 className={styles.summaryTitle}>
          {isEditingName && onNameChange ? (
            <Input
              value={product.name}
              onChange={(value) => {
                onNameChange(value);
                setIsEditingName(false);
              }}
              placeholder="Название товара"
              className={styles.nameInput}
            />
          ) : (
            <span 
              onClick={(e) => {
                if (onNameChange) {
                  e.stopPropagation();
                  setIsEditingName(true);
                }
              }}
              style={{ cursor: onNameChange ? 'pointer' : 'default' }}
            >
              {product.name}
            </span>
          )}
          {' - Итоговые показатели'}
          <span className={styles.toggleIcon}>
            {isExpanded ? '▼' : '▶'}
          </span>
        </h3>
        
        {/* Блок с ключевыми метриками */}
        <div className={styles.summaryMetrics}>
          {/* Маржа на Wildberries */}
          <div className={styles.metric}>
            <span className={styles.metricLabel}>WB Маржа:</span>
            <span 
              className={styles.metricValue} 
              style={{ color: marginWB > 0 ? '#0ae815' : '#f54242' }}
            >
              {marginWB.toFixed(1)}%
            </span>
          </div>
          
          {/* Маржа на Ozon */}
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Ozon Маржа:</span>
            <span 
              className={styles.metricValue} 
              style={{ color: marginOzon > 0 ? '#0ae815' : '#f54242' }}
            >
              {marginOzon.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Детализированная информация (показывается при раскрытии) */}
      {isExpanded && (
        <div className={styles.detailedMetrics}>
          <div className={styles.metricsGrid}>
            {/* Колонка с себестоимостью */}
            <div className={styles.metricsColumn}>
              <h4 className={styles.columnTitle}>Себестоимость</h4>
              
              <div className={styles.metricRow}>
                <span>Закупка (1 шт):</span>
                <span>{(product.purchaseCostPerUnit || 0).toFixed(2)} ₽</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Логистика (1 шт):</span>
                <span>{(product.deliveryCostPerUnit || 0).toFixed(2)} ₽</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Упаковка (1 шт):</span>
                <span>{(product.packagingLogisticsCostPerUnit || 0).toFixed(2)} ₽</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Итого себестоимость:</span>
                <span className={styles.totalValue}>
                  {(product.totalUnitCost || 0).toFixed(2)} ₽
                </span>
              </div>
            </div>

            {/* Колонка с продажами */}
            <div className={styles.metricsColumn}>
              <h4 className={styles.columnTitle}>Продажи</h4>
              
              <div className={styles.metricRow}>
                <span>Цена WB:</span>
                <span>{(product.wbPrice || 0).toFixed(2)} ₽</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Цена Ozon:</span>
                <span>{(product.ozonPrice || 0).toFixed(2)} ₽</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Прибыль WB:</span>
                <span style={{ color: profitWB > 0 ? '#2e7d32' : '#c62828' }}>
                  {profitWB.toFixed(2)} ₽
                </span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Прибыль Ozon:</span>
                <span style={{ color: profitOzon > 0 ? '#2e7d32' : '#c62828' }}>
                  {profitOzon.toFixed(2)} ₽
                </span>
              </div>
            </div>

            {/* Колонка с рентабельностью */}
            <div className={styles.metricsColumn}>
              <h4 className={styles.columnTitle}>Рентабельность</h4>
              
              <div className={styles.metricRow}>
                <span>ROI WB:</span>
                <span style={{ color: marginWB > 0 ? '#2e7d32' : '#c62828' }}>
                  {product.totalUnitCost 
                    ? (profitWB / product.totalUnitCost * 100).toFixed(1) 
                    : '0.0'}%
                </span>
              </div>
              
              <div className={styles.metricRow}>
                <span>ROI Ozon:</span>
                <span style={{ color: marginOzon > 0 ? '#2e7d32' : '#c62828' }}>
                  {product.totalUnitCost 
                    ? (profitOzon / product.totalUnitCost * 100).toFixed(1) 
                    : '0.0'}%
                </span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Выкуп WB:</span>
                <span>{product.buyoutPercent}%</span>
              </div>
              
              <div className={styles.metricRow}>
                <span>Выкуп Ozon:</span>
                <span>{product.buyoutPercent}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};