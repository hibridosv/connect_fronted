'use client';

import { useOrderRestaurantFnLogic } from '@/hooks/order/restaurant/useOrderRestaurantFnLogic';
import { Order } from '@/interfaces/order';
import { extractActiveFeature } from '@/lib/config/config';
import { permissionExists } from '@/lib/utils';
import useConfigStore from '@/stores/configStore';
import ordersStore from '@/stores/orders/ordersStore';
import useToastMessageStore from '@/stores/toastMessageStore';
import useStateStore from '@/stores/useTempStorage';
import { OrderType } from '@/services/enums';

export interface ServiceTypeSelectI {
  order: Order;
}

export function ServiceTypeSelect(props: ServiceTypeSelectI) {
  const { order } = props
  const { activeConfig, permission, configurations } = useConfigStore();
  const { sending } = ordersStore();
  const { setError } =  useToastMessageStore();
  const { setElement, getElement, clearElement } = useStateStore();
  const isDelivery = activeConfig && activeConfig.includes("restaurant-sales-delivery");
  const isQuick = activeConfig && activeConfig.includes("restaurant-sales-quick");
  const isHere = activeConfig && activeConfig.includes("restaurant-sales-here");
  const permissionDelivery = permissionExists(permission, "restaurant-sales-delivery");
  const permissionQuick = permissionExists(permission, "restaurant-sales-quick");
  const permissionHere = permissionExists(permission, "restaurant-sales-here");
  const serviceType: number = getElement('serviceType');
  const { saveAndOut } = useOrderRestaurantFnLogic();


  const countFeatures = () => {
    let config = configurations && extractActiveFeature(configurations);
    const features = [
      "restaurant-sales-delivery",
      "restaurant-sales-quick",
      "restaurant-sales-here"
    ];
    return features.filter(feature => config && config?.includes(feature)).length;
  }
  
  if (countFeatures() === 0) return <></>;

    const handleSelected = async (option: number)=>{
    if (serviceType == OrderType.QUICK_SALE) {
      if (option == OrderType.QUICK_SALE) return;
      if(order?.invoiceproducts){
        setError({message :"Debe facturar o eliminar la orden activa"});
        return false;
      }
    }
    if (serviceType == OrderType.TABLE_SERVICE) {
      if(order?.invoiceproducts){
        await saveAndOut(order.id)
      }
      clearElement('selectedTable');
    }
    if (serviceType == OrderType.DELIVERY) {
      if(order?.invoiceproducts){
        await saveAndOut(order.id)
      }
      clearElement('clientOrder');
      clearElement('clientSelectedByDelivery');
    }
    setElement("serviceType", option);
  }


  return (
        <div className="flex justify-around w-full h-7 shadow-md">
          { isDelivery && permissionDelivery &&
          <div className={`w-full font-medium clickeable-table ${serviceType == OrderType.DELIVERY ? 'bg-bg-subtle text-text-base' : 'bg-secondary text-text-inverted'} items-center text-center`} 
          onClick={sending ? ()=>{} : ()=> handleSelected(OrderType.DELIVERY)}>Delivery</div> 
          }
          { isQuick && permissionQuick &&
          <div className={`w-full font-medium clickeable-table ${serviceType == OrderType.QUICK_SALE ? 'bg-bg-subtle text-text-base cursor-not-allowed' : 'bg-secondary text-text-inverted'} items-center text-center`} 
          onClick={sending ? ()=>{} : ()=> handleSelected(OrderType.QUICK_SALE)}>Venta Rápida</div> 
          }
          { isHere && permissionHere &&
          <div className={`w-full font-medium clickeable-table ${serviceType == OrderType.TABLE_SERVICE ? 'bg-bg-subtle text-text-base' : 'bg-secondary text-text-inverted'} items-center text-center`} 
          onClick={sending ? ()=>{} : ()=> handleSelected(OrderType.TABLE_SERVICE)}>Servicio Mesa</div> 
          }
    </div>
);
}
