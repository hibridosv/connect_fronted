import { useEffect } from 'react';
import cashAccountStore from '@/stores/cash/cashAccountStore';
import { ActiveStatus } from '@/services/enums';


export function useCashAccountLogic() {
 const { loadAccount } = cashAccountStore();

    useEffect(() => {
        loadAccount(`cash/accounts?sort=-created_at&filterWhere[status]==${ActiveStatus.ACTIVE}`);
    }, [loadAccount]);

}
