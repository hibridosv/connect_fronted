import { useInvoiceDetailsLogic } from "@/hooks/invoicing/useInvoiceDetailsLogic";
import useConfigStore from "@/stores/configStore";
import useModalStore from "@/stores/modalStorage";
import useToastMessageStore from "@/stores/toastMessageStore";
import { FaFilePdf, FaPrint } from "react-icons/fa";
import { MdAssignmentReturn, MdCreditScore } from "react-icons/md";
import { activeReturns, isReturnAvailable } from "@/lib/returns";
import { RiDeleteBin2Line } from "react-icons/ri";
import { ButtonDownloadGet } from "../button/button-download-get";
import { DeleteModal } from "../DeleteModal";
import { InvalidateDocumentModal, SIN_INVALIDACION_MH } from "./InvalidateDocumentModal";


import { OrderStatus, ActiveStatus } from '@/services/enums';
export interface InvoiceDetailsButtonsI {
  order: any;
}



export function InvoiceDetailsButtons(props: InvoiceDetailsButtonsI) {
    const { order } = props;
    const { activeConfig, client } = useConfigStore();
    const { setError } = useToastMessageStore();
    const { printOrder, printing, deleting, deleteOrder } = useInvoiceDetailsLogic(order?.id, false);
    const { modals, closeModal, openModal} = useModalStore();
    const API_URL = process.env.NEXT_PUBLIC_URL_API;
    const isSending = printing;
    const isCreditNoteAvailable = (order?.invoice_assigned?.type == 3 || order?.invoice_assigned?.type == 2);
    const activeCreditNotes = order?.creditnotes?.filter((note: any) => note.status === ActiveStatus.ACTIVE) ?? [];
    const creditNotesTotal = activeCreditNotes.reduce((sum: number, note: any) => sum + Number(note.total ?? 0), 0);
    const creditNotesTips = activeCreditNotes.reduce((sum: number, note: any) => sum + Number(note.tips ?? 0), 0);
    // sin saldo de productos ni de propina ya no cabe otra nota (la propina va fuera del total de la orden)
    const hasCreditNote = activeCreditNotes.length > 0 && creditNotesTotal >= Number(order?.total ?? 0)
      && creditNotesTips >= Number(order?.attributes?.tips ?? 0) - 0.005;
    const isActive = order?.status == OrderStatus.PAID;
    const isDeleted = order?.status == OrderStatus.CANCELED;
    const isElectronic = order?.invoice_assigned?.is_electronic === 1;
    // Evento de Retorno: Factura, Exportacion o Sujeto Excluido electronicos, dentro del plazo
    const isReturnEnabled = isReturnAvailable(order);
    const hasActiveReturns = activeReturns(order).length > 0;

  if (!order) return null;


  return (
            <div className="bg-bg-content border border-bg-subtle rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">

                { activeConfig && activeConfig.includes("print-link") ? (
                  <ButtonDownloadGet
                    autoclass={false} 
                    href={`id=${order?.id}&route=download.pdf.invoice`}
                    style="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-info transition-colors duration-200 clickeable"
                  >
                    <div className="p-3 bg-bg-subtle rounded-full">
                      <FaPrint size={28} />
                    </div>
                    <span className="text-xs font-medium">Imprimir</span>
                  </ButtonDownloadGet>
                ) : (
                  <button
                    title="Imprimir"
                    disabled={isSending}
                    onClick={() => printOrder(order?.id)}
                    className="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-info transition-colors duration-200 clickeable"
                  >
                    <div className="p-3 bg-bg-subtle rounded-full">
                      <FaPrint size={28} />
                    </div>
                    <span className="text-xs font-medium">Imprimir</span>
                  </button>
                )}

                {isElectronic && (
                  <a
                    href={`${API_URL}documents/download/pdf/${order?.id}/${client?.id}`}
                    target="_blank"
                    title="Descargar PDF electrónico"
                    className="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-danger transition-colors duration-200 clickeable"
                  >
                    <div className="p-3 bg-bg-subtle rounded-full">
                      <FaFilePdf size={28} />
                    </div>
                    <span className="text-xs font-medium">PDF DTE</span>
                  </a>
                )}

                {isCreditNoteAvailable && (
                  <button
                    title="Crear nota de crédito"
                    onClick={() => {
                      if (isDeleted) {
                        setError({ message: "Este documento ya se encuentra eliminado" });
                      } else {
                        openModal('createCreditNote');
                      }
                    }}
                    disabled={isDeleted || isSending || hasCreditNote}
                    className="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-info disabled:text-text-muted/50 disabled:cursor-not-allowed transition-colors duration-200 clickeable"
                  >
                    <div className="p-3 bg-bg-subtle rounded-full">
                      <MdCreditScore size={28} />
                    </div>
                    <span className="text-xs font-medium">Nota C.</span>
                  </button>
                )}

                {isReturnEnabled && (
                  <button
                    title="Crear retorno de productos"
                    onClick={() => openModal('createReturn')}
                    disabled={isSending}
                    className="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-warning disabled:text-text-muted/50 disabled:cursor-not-allowed transition-colors duration-200 clickeable"
                  >
                    <div className="p-3 bg-bg-subtle rounded-full">
                      <MdAssignmentReturn size={28} />
                    </div>
                    <span className="text-xs font-medium">Retorno</span>
                  </button>
                )}

                <button
                  title="Anular orden"
                  onClick={() => {
                    if (isDeleted) {
                      setError({ message: "Este documento ya se encuentra eliminado" });
                    } else if (hasActiveReturns) {
                      // el MH no permite invalidar el documento con un Evento de Retorno validado
                      setError({ message: "Primero anule los retornos del documento" });
                    } else if (creditNotesTotal > 0) {
                      // con notas activas connect no anula: devolveria otra vez su inventario
                      setError({ message: "Primero anule las notas de crédito del documento" });
                    } else {
                      openModal('invalidateOrder');
                    }
                  }}
                  disabled={isDeleted || isSending || deleting || hasCreditNote}
                  className="flex flex-col items-center justify-center gap-1 text-text-muted hover:text-danger disabled:text-text-muted/50 disabled:cursor-not-allowed transition-colors duration-200 clickeable"
                >
                  <div className="p-3 bg-bg-subtle rounded-full">
                    <RiDeleteBin2Line size={28} />
                  </div>
                  <span className="text-xs font-medium">Anular</span>
                </button>
              </div>
              {isElectronic ? (
                <InvalidateDocumentModal
                        isShow={modals.invalidateOrder}
                        record={order}
                        isSending={deleting}
                        onConfirm={(data) => deleteOrder(order?.id, data)}
                        onClose={() => closeModal('invalidateOrder')} />
              ) : (
                // sin factura electronica no hay Evento de Invalidacion: confirmacion simple como antes
                <DeleteModal
                        isShow={modals.invalidateOrder}
                        header="Anular documento"
                        text={`¿Está seguro de anular ${order?.invoice_assigned?.name ?? "el documento"} N° ${order?.invoice ?? "--"}?`}
                        textDelete="Sí, Anular"
                        isSending={deleting}
                        onDelete={() => deleteOrder(order?.id, SIN_INVALIDACION_MH)}
                        onClose={() => closeModal('invalidateOrder')} />
              )}
            </div>
  )
}