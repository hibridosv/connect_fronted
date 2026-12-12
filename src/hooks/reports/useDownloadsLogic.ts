import { DateRangeValues } from '@/components/button/DateRange';
import useReverb from '@/hooks/useReverb';
import { createService, getServices } from '@/services/services';
import useConfigStore from '@/stores/configStore';
import useStateStore from '@/stores/stateStorage';
import { useCallback, useEffect, useState } from 'react';
import { useDownloadLink } from '../useDownloadLink';
import useToastMessageStore from '@/stores/toastMessageStore';

// Avance de una exportacion que billing avisa por Reverb (ExportProgressEvent), por id de descarga
export interface DownloadProgress { processed: number; total: number }

export function useDownloadsLogic(url: string) {
    const [ history, setHistory ] = useState(null) as any;
    const [ progress, setProgress ] = useState<Record<string, DownloadProgress>>({});
    const { openLoading, closeLoading, loading } = useStateStore()
    const { links, addLink} = useDownloadLink();
    const { tenant } = useConfigStore();

    // Escucha el avance de las exportaciones de este negocio (sin consultas repetidas: billing avisa cada ~50 documentos)
    const { data: event, random } = useReverb(`${tenant?.id}-channel-downloads`, 'ExportProgressEvent', !!tenant?.id);

    const handleGet = useCallback(async (url: string) => {
        openLoading("downloads");
        try {
            const response = await getServices(url);
            setHistory(response.data.data);
        } catch (error) {
            useToastMessageStore.getState().setError(error);
        } finally {
            closeLoading("downloads");
        }
    }, [closeLoading, openLoading]);

    // Recarga la lista sin mostrar el esqueleto (al terminar, fallar o volver a la pantalla)
    const refreshSilently = useCallback(async () => {
        try {
            const response = await getServices(url);
            setHistory(response.data.data);
        } catch { /* el aviso de error ya lo muestra la carga inicial */ }
    }, [url]);

    const handleGenerateDocuments = async (type: 'pdf' | 'json', months?: number) => {
        openLoading("creating");
        const data = {
          type,
          ...(months !== undefined && { months }),
        }
        try {
          const response = await createService(`downloads/zip/generate`, data);
          if (response.status === 200) {
            await refreshSilently();
          }
        } catch (error) {
          useToastMessageStore.getState().setError(error);
          refreshSilently();
        } finally {
          closeLoading("creating");
        }
    };

    const handleCreateLinks = async (values: DateRangeValues) => { 
        openLoading('loading')
        addLink(values, 'download.excel.electronic', values.anexo ? [{name: "anexo", value: values.anexo } , { name: "sucursal", value: values.sucursal }] : null);
        closeLoading('loading')
    }

    useEffect(() => {
        (async () => { 
            await handleGet(url)
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [url, handleGet]);

    // Aviso de billing: el avance se guarda en memoria; al terminar o fallar se vuelve a pedir la lista
    useEffect(() => {
        if (!event) return;
        if (event.status === 'processing') {
            setProgress(prev => ({ ...prev, [event.download_id]: { processed: event.processed, total: event.total } }));
            return;
        }
        if (event.status === 'failed') {
            useToastMessageStore.getState().setError({ message: event.message || 'No se pudo generar el archivo' });
        }
        refreshSilently();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [random]);

    // Si se perdieron avisos (pestaña en segundo plano, sin red) la lista se pide otra vez al volver
    useEffect(() => {
        const onVisible = () => { if (document.visibilityState === 'visible') refreshSilently(); };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('online', refreshSilently);
        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('online', refreshSilently);
        };
    }, [refreshSilently]);

    return { history, progress, handleGet, loading, handleGenerateDocuments, links, handleCreateLinks }

}
