import { Button, Preset } from "@/components/button/button";
import { ClientsSearch } from "@/components/search/ClientsSearch";
import { ShowClientSearched } from "@/components/search/ShowClientSearched";
import useModalStore from "@/stores/modalStorage";
import useTempStorage from "@/stores/useTempStorage";
import { OrderType, DeliveryType } from '@/services/enums';


export function deliveryTypeRestaurant(type: number) {
    switch (type) {
      case DeliveryType.DINE_IN: return "Comer Aqui";
      case DeliveryType.TAKEOUT: return "Para Llevar";
      case DeliveryType.RESTAURANT_DELIVERY: return "Delivery";
    }
}

export function DeliveryContactSearch( { order }: any ) {
  const { getElement, setElement, clearElement} = useTempStorage();
  const { openModal } = useModalStore();
  const serviceType: number = getElement('serviceType');


  if (serviceType != OrderType.DELIVERY || order?.invoiceproducts) return <></>

  const handleSelect = () =>{
    const client = getElement('clientSelectedByDelivery');
    setElement('clientOrder', client);
  }

  const handleDelete = () =>{
    clearElement('clientOrder');
  }


      return (
            <div>
              <div className="m-2 mt-8">
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <ClientsSearch param="customers" placeholder="Buscar Cliente Delivery" tempSelectedName="clientSelectedByDelivery"
                    onSelect={handleSelect} />
                  </div>
                  <Button preset={Preset.smallPlus} onClick={() => openModal('contactAdd')} disabled={false} />
                </div>
                <ShowClientSearched tempSelectedName="clientSelectedByDelivery" onClose={handleDelete} />
              </div>
            </div>
          );

}
