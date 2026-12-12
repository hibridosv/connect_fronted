import { ChatbotWhatsappConnection, ChatbotWhatsappQr } from '@/interfaces/chatbot';
import { createService, getServices } from '@/services/services';
import { create } from 'zustand';
import useToastMessageStore from '../toastMessageStore';

interface ChatbotWhatsappStoreI {
  connection: ChatbotWhatsappConnection | null;
  qr: ChatbotWhatsappQr | null;
  loading: boolean;
  loadingQr: boolean;
  closing: boolean;
  loadConnection: (silent?: boolean) => Promise<void>;
  loadQr: () => Promise<void>;
  logout: () => Promise<boolean>;
}

/** Canal de WhatsApp del negocio. En Evolution connect pide a billing el estado y el QR para vincular el número */
const chatbotWhatsappStore = create<ChatbotWhatsappStoreI>((set) => ({
  connection: null,
  qr: null,
  loading: false,
  loadingQr: false,
  closing: false,

  // silent: el sondeo mientras se espera el escaneo no muestra el esqueleto ni errores
  loadConnection: async (silent = false) => {
    if (!silent) set({ loading: true });
    try {
      const response = await getServices('chatbot/settings/whatsapp');
      set({ connection: response.data.data });
    } catch (error) {
      if (!silent) useToastMessageStore.getState().setError(error);
    } finally {
      if (!silent) set({ loading: false });
    }
  },

  loadQr: async () => {
    set({ loadingQr: true });
    try {
      const response = await getServices('chatbot/settings/whatsapp/qr');
      set({ qr: response.data.data });
    } catch (error) {
      set({ qr: null });
      useToastMessageStore.getState().setError(error);
    } finally {
      set({ loadingQr: false });
    }
  },

  // desvincula el número actual; después se pide un QR nuevo
  logout: async () => {
    set({ closing: true });
    try {
      const response = await createService('chatbot/settings/whatsapp/logout', {});
      useToastMessageStore.getState().setMessage(response);
      set({ qr: null });
      return true;
    } catch (error) {
      useToastMessageStore.getState().setError(error);
      return false;
    } finally {
      set({ closing: false });
    }
  },
}));

export default chatbotWhatsappStore;
