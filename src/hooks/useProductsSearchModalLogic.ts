'use client'
import productSearchModalStore from '@/stores/productSearchModalStore';
import { useEffect, useRef } from 'react';
import { ActiveStatus } from '@/services/enums';

export function useProductsSearchModalLogic(currentPage: any, searchTerm: string) {
  const { loadProducts } = productSearchModalStore()
  // última búsqueda pedida; es un ref (no estado) para no volver a disparar el efecto
  const lastQuery = useRef("");

  useEffect(() => {
        if (searchTerm == "") {
          // al limpiar el buscador se puede volver a pedir la misma búsqueda
          lastQuery.current = "";
          return;
        }
        const query = searchTerm;
        if (query != lastQuery.current) {
          lastQuery.current = query;
          loadProducts(`products?sort=description&filterWhere[status]==${ActiveStatus.ACTIVE}&filterWhere[is_restaurant]==0&included=prices&perPage=300&page=1${searchTerm}`)
        }
  }, [loadProducts, searchTerm])

}
