"use client";
import { Alert } from "@/components/Alert/Alert";
import { Button, Preset } from "@/components/button/button";
import Modal from "@/components/modal/Modal";
import { useClientCreditLimitLogic } from "@/hooks/accounts/useClientCreditLimitLogic";
import { useOrderFnLogic } from "@/hooks/order/product/useOrderFnLogic";
import { calculateOrderTotal, numberToMoney } from "@/lib/utils";
import useConfigStore from "@/stores/configStore";
import ordersStore from "@/stores/orders/ordersStore";
import useTempStorage from "@/stores/useTempStorage";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { HiCurrencyDollar } from "react-icons/hi2";
import { CreditPlanFields } from "./CreditPlanFields";
import { OrderTotal } from "./OrderTotal";
import { PaymentType, ActiveStatus } from '@/services/enums';

export interface PayModalI {
  onClose: () => void;
  isShow: boolean;
}

export const nameOfPaymentType = (type: number) => {
  switch (type) {
    case PaymentType.CASH: return "Efectivo"
    case PaymentType.CARD: return "Tarjeta"
    case PaymentType.TRANSFER: return "Transferencia"
    case PaymentType.CHECK: return "Cheque"
    case PaymentType.CREDIT: return "Credito"
    case PaymentType.MIXED: return "Mixto"
    default: return "N/A"
  }
}

export function PayModal(props: PayModalI) {
  const { onClose, isShow } = props;
  const { payMethods, system } = useConfigStore();
  const { order, collecting, sending } = ordersStore();
  const { register, handleSubmit, reset, setFocus, setValue, watch, formState: { errors } } = useForm();
  const { setElement, getElement} = useTempStorage();
  const payMethod = getElement('payMethod') ?? PaymentType.CASH;
  const { pay } = useOrderFnLogic();
  const { summary: creditSummary, exceedsLimit } = useClientCreditLimitLogic(order?.client_id, order ? calculateOrderTotal(order) : 0, isShow && payMethod === PaymentType.CREDIT);

  useEffect(() => {
    if (isShow) {
      setFocus('cash');
      setValue('cash', '');
    }
  }, [setFocus, isShow, payMethod, setValue])

  if (!isShow || !order) return null;

  return (
    <Modal show={isShow} onClose={onClose} size="md" headerTitle="" closeOnOverlayClick={false} removeTitle={true}>
      <Modal.Body>
        <div className="relative overflow-hidden min-h-[220px]">
          <div className={`p-4 space-y-6 transition-all duration-500 ${collecting ? 'blur-sm opacity-20 pointer-events-none' : ''}`}>
            <OrderTotal />
              <div>
                <form onSubmit={handleSubmit(pay)} className="w-full">
                { (payMethod === PaymentType.CASH || payMethod === PaymentType.MIXED ) ? (
                  <div>
                      <label htmlFor="default-search" className="sr-only">Buscar</label>
                      <div className="relative">
                        <input
                          type={`${order?.invoice_assigned?.type == 8 ? "hidden" : "number"}`}
                          step="any"
                          id="cash"
                          className="input"
                          placeholder="Ingrese la cantidad de efectivo"
                          {...register("cash")}
                        />
                      </div>
                        <div className="flex justify-center mt-2">
                          <Button type="submit" text={`${order?.invoice_assigned?.type == 8 ? "Crear nota de Envío" : "Cobrar"}`} disabled={collecting} preset={collecting ? Preset.saving : Preset.save} isFull />
                        </div>
                        { (payMethod == PaymentType.MIXED) && 
                          <Alert type="danger" text="Ingrese el monto en efectivo el resto se cobrara con tarjeta" isDismissible={false} className='my-1' />
                        }
                    </div>
                  ) :
                  (
                    <>
                    { payMethod === PaymentType.CREDIT && order?.client_id && order?.client?.is_credit_block != 1 && exceedsLimit && creditSummary &&
                      <Alert type="warning" isDismissible={false} className="my-2"
                        text={`El cliente supera su límite de crédito: saldo ${numberToMoney(creditSummary.balance, system)} + esta venta ${numberToMoney(calculateOrderTotal(order), system)}, límite ${numberToMoney(creditSummary.credit_limit ?? 0, system)}`} /> }
                    { payMethod === PaymentType.CREDIT && order?.client_id && order?.client?.is_credit_block != 1 &&
                      <CreditPlanFields register={register} watch={watch} setValue={setValue} total={calculateOrderTotal(order)} /> }
                    <div className="flex justify-center mt-3">
                      { payMethod === PaymentType.CREDIT && !order?.client_id ?
                       <Alert text="Debe agregar un cliente para continuar con el credito" type="danger" isDismissible={false} /> :
                       payMethod === PaymentType.CREDIT && order?.client_id && order?.client?.is_credit_block == 1 ?
                        <Alert text="Cliente bloqueado para otorgar credito" type="danger" isDismissible={false} /> :
                        <Button type="submit" preset={collecting ? Preset.saving : Preset.primary}
                        text={ payMethod === PaymentType.CREDIT  ? `Asignar Credito` : `Pagar con ${nameOfPaymentType(payMethod)}`} disabled={collecting} />
                      }
                    </div>
                    </>
                  )}
                </form>
              </div>
          </div>

          {collecting && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-bg-content/80 animate-fade-in">
              <div className="absolute w-2 h-2 top-6 left-10 bg-primary/20 rounded-full animate-float" />
              <div className="absolute w-1.5 h-1.5 top-14 right-12 bg-accent/20 rounded-full animate-float-slow" />
              <div className="absolute w-1 h-1 bottom-20 left-14 bg-primary/15 rounded-full animate-float-diagonal" />
              <div className="absolute w-2 h-2 bottom-10 right-20 bg-accent/15 rounded-full animate-float" />

              <div className="relative flex items-center justify-center mb-5">
                <div className="absolute w-16 h-16 rounded-full bg-primary/10 animate-ping" />
                <div className="absolute w-20 h-20 rounded-full border-2 border-transparent border-t-primary/50 animate-spin" />
                <div className="absolute w-24 h-24 rounded-full border border-transparent border-b-accent/30 animate-[spin_3s_linear_infinite_reverse]" />
                <div className="relative w-14 h-14 bg-bg-content rounded-full flex items-center justify-center border-2 border-primary/20 shadow-lg shadow-primary/10 animate-pulse-glow">
                  <HiCurrencyDollar className="w-7 h-7 text-primary" />
                </div>
              </div>

              <p className="text-base font-semibold text-text-base animate-slide-up">
                Procesando cobro
              </p>
              <p className="text-xs text-text-muted mt-1 animate-slide-up-delay">
                Espere un momento...
              </p>

              <div className="w-44 h-1 bg-bg-subtle rounded-full mt-4 overflow-hidden animate-slide-up-delay-2">
                <div className="h-full w-1/2 bg-gradient-to-r from-primary/40 via-primary to-primary/40 rounded-full animate-shimmer" />
              </div>
            </div>
          )}
        </div>
      </Modal.Body>
          { !collecting && order?.invoice_assigned?.type != 8 &&
          <div className='flex justify-between px-4 py-2 text-sm font-semibold border border-bg-subtle rounded-lg transition-colors duration-150'>
            {
              payMethods && payMethods.length > 0 && payMethods.map((method: any) => {
                if (method.status == ActiveStatus.INACTIVE) return null;
                return (<span key={method.id} className={`mx-1 text-sm clickeable transition-colors duration-150 ${payMethod === method.iden ? 'font-bold text-primary' : 'text-text-muted'}`}
                  onClick={()=>setElement('payMethod', method.iden)}>{method.name}</span>);
              })
            }
          </div> }
      <Modal.Footer>
        <Button onClick={onClose} preset={Preset.close} isFull disabled={collecting} /> 
      </Modal.Footer>
    </Modal>
  );

}
