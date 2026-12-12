'use client'
import { useEffect, useRef } from 'react';
import { useGetRequest } from '../request/useGetRequest';
import { OrderStatus } from '@/services/enums';

export function useSearchDocumentLogic(currentPage: any, searchTerm: string) {
  const { getRequest, responseData, loading } = useGetRequest();
  // última búsqueda pedida; es un ref (no estado) para no volver a disparar el efecto
  const lastQuery = useRef<string | null>(null);



  useEffect(() => {

        const query = searchTerm;
        // búsqueda nueva: vuelve a la página 1
        const page = query !== lastQuery.current ? "&page=1" : currentPage;
        lastQuery.current = query;
        getRequest(`orders?filterWhereIn[status]=${OrderStatus.PAID},${OrderStatus.CANCELED}&included=invoiceAssigned,client,casheir&sort=-charged_at&perPage=15${page}${searchTerm}`, false)
  }, [currentPage, searchTerm, getRequest])

  return { loading, responseData};

}
