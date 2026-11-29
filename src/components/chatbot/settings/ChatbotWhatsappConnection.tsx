'use client';
import { Spinner } from '@/components/Spinner';
import { Button, Preset } from '@/components/button/button';
import { Alert } from '@/components/Alert/Alert';
import { ChatbotWhatsappConnection as ConnectionI, ChatbotWhatsappQr } from '@/interfaces/chatbot';
import { useState } from 'react';

export interface ChatbotWhatsappConnectionI {
  connection: ConnectionI;
  qr: ChatbotWhatsappQr | null;
  loadingQr: boolean;
  closing: boolean;
  onLogout: () => Promise<boolean>;
}

/** Evolution: vincular el numero del negocio escaneando el QR, o desvincularlo para usar otro */
export function ChatbotWhatsappConnection({ connection, qr, loadingQr, closing, onLogout }: ChatbotWhatsappConnectionI) {
  const [confirming, setConfirming] = useState(false);
  const linked = connection.status === 'open';

  const logout = async () => {
    await onLogout();
    setConfirming(false);
  };

  if (linked) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-success" />
          <span className="font-semibold text-text-base">Conectado</span>
          {connection.phone && <span className="text-text-muted">· +{connection.phone}</span>}
        </div>
        <p className="text-xs text-text-muted leading-snug">
          Este es el número del bot. Si alguien del negocio le escribe a un cliente desde este mismo celular, el bot deja de responder esa conversación por 12 horas.
        </p>
        {confirming ? (
          <div className="flex items-center gap-2">
            <Button preset={closing ? Preset.saving : Preset.danger} text={closing ? undefined : 'Sí, desvincular'} disabled={closing} onClick={logout} />
            <Button preset={Preset.secondary} text='Cancelar' disabled={closing} onClick={() => setConfirming(false)} />
            <span className="text-xs text-text-muted">El bot dejará de responder hasta que se vincule un número.</span>
          </div>
        ) : (
          <Button preset={Preset.secondary} text='Desvincular número' onClick={() => setConfirming(true)} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-warning animate-pulse" />
        <span className="font-semibold text-text-base">Esperando que se escanee el código</span>
      </div>
      <ol className="list-decimal list-inside text-xs text-text-muted leading-relaxed space-y-0.5">
        <li>En el celular del negocio abre WhatsApp &gt; Dispositivos vinculados.</li>
        <li>Toca &quot;Vincular un dispositivo&quot; y escanea este código.</li>
        <li>Cuando se conecte, esta pantalla se actualiza sola.</li>
      </ol>
      <div className="flex items-center justify-center bg-white rounded-lg border border-bg-subtle p-3 w-fit min-h-[220px] min-w-[220px]">
        {qr?.qr ? (
          // el QR llega de Evolution como imagen base64 y se renueva solo
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr.qr} alt="Código QR para vincular WhatsApp" className="w-52 h-52" />
        ) : (
          <Spinner size={28} />
        )}
      </div>
      <p className="text-xs text-text-muted">{loadingQr ? 'Actualizando el código...' : 'El código se renueva solo cada pocos segundos.'}</p>
      <Alert type="warning" text="Evolution no es la API oficial de WhatsApp: úsalo con un número que atienda a clientes que ya te escribieron. Escribir a muchas personas que no lo esperan puede hacer que WhatsApp bloquee el número." />
    </div>
  );
}
