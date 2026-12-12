import { IndicatorType } from '@/components/Indicators';
import { OrderType, DeliveryType } from '@/services/enums';

export const orderTypeMap: Record<number, string> = {
  [OrderType.QUICK_SALE]: 'Venta Rápida',
  [OrderType.TABLE_SERVICE]: 'En Mesa',
  [OrderType.DELIVERY]: 'Delivery',
};

export const deliveryTypeMap: Record<number, { label: string; type: IndicatorType }> = {
  [DeliveryType.DINE_IN]: { label: 'Comer Aquí', type: 'success' },
  [DeliveryType.TAKEOUT]: { label: 'Para Llevar', type: 'warning' },
  [DeliveryType.RESTAURANT_DELIVERY]: { label: 'Delivery', type: 'danger' },
};

export const orderStatusMap: Record<number, { label: string; type: IndicatorType }> = {
  1: { label: 'Activo', type: 'info' },
  2: { label: 'Guardado', type: 'success' },
  3: { label: 'Pagado', type: 'danger' },
  4: { label: 'Anulado', type: 'warning' },
  6: { label: 'Eliminada', type: 'warning' },
};

export const orderStatusModalMap: Record<number, { label: string; className: string }> = {
  1: { label: 'Activo', className: 'bg-info/10 text-info' },
  2: { label: 'Guardado', className: 'bg-success/10 text-success' },
  3: { label: 'Pagado', className: 'bg-purple-500/10 text-purple-500' },
  4: { label: 'Anulado', className: 'bg-danger/10 text-danger' },
  6: { label: 'Eliminada', className: 'bg-warning/10 text-warning' },
};
