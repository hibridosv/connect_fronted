'use client'
import { ChatbotChannel } from '@/services/enums';
import chatbotWhatsappStore from '@/stores/chatbot/chatbotWhatsappStore';
import { useEffect } from 'react';

// cada cuanto se revisa si ya se escaneo el QR; el QR de WhatsApp se renueva solo cada ~20 s
const STATUS_EVERY_MS = 4000;
const QR_EVERY_MS = 18000;

/**
 * Canal de WhatsApp del negocio. En Evolution, mientras el numero no este vinculado, pide el QR y revisa el
 * estado hasta que se conecte.
 */
export function useChatbotWhatsappLogic() {
  const store = chatbotWhatsappStore();
  const { connection, loadConnection, loadQr } = store;
  const isEvolution = connection?.channel === ChatbotChannel.evolution;
  const linked = connection?.status === 'open';

  useEffect(() => { loadConnection(); }, [loadConnection]);

  useEffect(() => {
    if (!isEvolution || linked) return;
    loadQr();
    const qrTimer = setInterval(loadQr, QR_EVERY_MS);
    const statusTimer = setInterval(() => loadConnection(true), STATUS_EVERY_MS);
    return () => { clearInterval(qrTimer); clearInterval(statusTimer); };
  }, [isEvolution, linked, loadQr, loadConnection]);

  return { ...store, isEvolution, linked };
}
