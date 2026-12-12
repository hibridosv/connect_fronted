import { getPaymentTypeName } from "@/lib/utils";
import useModalStore from "@/stores/modalStorage";
import useTempStorage from "@/stores/useTempStorage";
import { DeliveryType, PaymentType } from '@/services/enums';


export function deliveryTypeRestaurant(type: number) {
    switch (type) {
      case DeliveryType.DINE_IN: return "Comer Aqui";
      case DeliveryType.TAKEOUT: return "Para Llevar";
      case DeliveryType.RESTAURANT_DELIVERY: return "Delivery";
    }
}

export function OptionsSelect( { order }: any) {
  const { getElement} = useTempStorage();
  const payMethod = getElement('payMethod') ?? PaymentType.CASH;
  const { openModal} = useModalStore();
  const deliveryType = getElement('deliveryType');


  if (!order?.invoiceproducts) return <></>
  if (order?.invoiceproducts.length == 0) return <></>
  const invoiceTypeSelected = order && order?.invoice_assigned;

      return (
            <div>
              <div className="flex justify-around w-full h-7 shadow-md">
                <div className="w-full font-medium clickeable-table bg-bg-subtle items-center text-center border-r-2" onClick={()=>{ openModal('deliveryType') }}>
                  { deliveryTypeRestaurant(deliveryType) }
                </div>
                <div className="w-full font-medium clickeable-table bg-info/20 items-center text-center" onClick={()=>{ openModal('invoiceType') }}>
                  { invoiceTypeSelected.name }
                </div>
                <div className="w-full font-medium clickeable-table bg-bg-subtle items-center text-center border-l-2" onClick={()=> { openModal('payMethod') }}>
                  {getPaymentTypeName(payMethod)}
                </div>
            </div>
            </div>
  );

}
