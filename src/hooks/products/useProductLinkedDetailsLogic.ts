import { Product } from '@/interfaces/products';
import useProductLinkedStore from '@/stores/products/productLinkedStore';
import { useEffect } from 'react';
import { ProductType } from '@/services/enums';



export function useProductLinkedDetailsLogic(product: Product, isShow: boolean) {
  const { loadProducts, products: productsLinked, loading, productId} = useProductLinkedStore();



    useEffect(() => {
        if (isShow && product && product.id && product.product_type == ProductType.COMPOUND && productId != product.id) {
            loadProducts(product?.id);
        }
    }, [product, isShow, loadProducts, productId]);

    return { productsLinked, loading  };
}
