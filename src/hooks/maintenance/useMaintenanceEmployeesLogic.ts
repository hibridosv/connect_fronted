'use client'
import useUserStore from '@/stores/UserStore';
import { useEffect } from 'react';
import { ActiveStatus } from '@/services/enums';

export function useMaintenanceEmployeesLogic() {
  const { loadUsers, users, loading } = useUserStore();

  useEffect(() => {
    loadUsers(`users?filterWhere[is_visible]==1&filterWhere[status]==${ActiveStatus.ACTIVE}&perPage=200`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { employees: users?.data ?? users ?? [], loading };
}
