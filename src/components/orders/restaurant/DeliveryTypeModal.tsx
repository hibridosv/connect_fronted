"use client";
import { Button, Preset } from "@/components/button/button";
import { LiComponent } from "@/components/button/LiComponent";
import Modal from "@/components/modal/Modal";
import { useOrderRestaurantFnLogic } from "@/hooks/order/restaurant/useOrderRestaurantFnLogic";
import { UpdateServiceInterface } from "@/services/Interfaces";
import useModalStore from "@/stores/modalStorage";
import ordersStore from "@/stores/orders/ordersStore";
import useTempStorage from "@/stores/useTempStorage";
import { DeliveryType } from '@/services/enums';

export interface DeliveryTypeModalI {
  onClose: () => void;
  isShow: boolean;
}

export function DeliveryTypeModal(props: DeliveryTypeModalI) {
  const { onClose, isShow } = props;
  const { order } = ordersStore();
    const { update: updateRestaurant } = useOrderRestaurantFnLogic();

  const { closeModal} = useModalStore();
  const { setElement, getElement} = useTempStorage();
  const deliveryType: number = getElement('deliveryType'); // aqui, llevar, delivery

  const handleUpdate = async(type: any) => {
        let values: UpdateServiceInterface = {
          row: "delivery_type",
          value: type
        }
        const success = await updateRestaurant(order.id, values);
        if (success) {
          setElement('deliveryType', type);
          closeModal('deliveryType');
        }

  }

  if (!isShow || !order) return null;
  
  return (
    <Modal show={isShow} onClose={onClose} size="xs" headerTitle="Tipo de entrega" closeOnOverlayClick={false} hideCloseButton={true} >
      <Modal.Body>
        <div className="flex flex-col gap-4">
          <div className="bg-bg-base rounded-lg border border-bg-subtle/80">
            <ul className="divide-y divide-bg-subtle">
              <LiComponent
                  content="Comer Aqui"
                  onClick={deliveryType == DeliveryType.DINE_IN ? ()=>{} :  ()=> handleUpdate(DeliveryType.DINE_IN)}
                  style={`${deliveryType == DeliveryType.DINE_IN && 'font-bold bg-primary/10 text-primary hover:bg-primary/20'}`}
                />
              <LiComponent
                  content="Para LLevar"
                  onClick={deliveryType == DeliveryType.TAKEOUT ? ()=>{} :  ()=> handleUpdate(DeliveryType.TAKEOUT)}
                  style={`${deliveryType == DeliveryType.TAKEOUT && 'font-bold bg-primary/10 text-primary hover:bg-primary/20'}`}
                />
              <LiComponent
                  content="Delivery"
                  onClick={deliveryType == DeliveryType.RESTAURANT_DELIVERY ? ()=>{} :  ()=> handleUpdate(DeliveryType.RESTAURANT_DELIVERY)}
                  style={`${deliveryType == DeliveryType.RESTAURANT_DELIVERY && 'font-bold bg-primary/10 text-primary hover:bg-primary/20'}`}
                />
            </ul>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onClose} preset={Preset.close} /> 
      </Modal.Footer>
    </Modal>
  );

}
