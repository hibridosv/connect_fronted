'use client'
import useUserStore from '@/stores/UserStore';
import { useEffect } from 'react';
import { ActiveStatus } from '@/services/enums';


export function useOrderLoadersLogic(isShow: boolean = false) {
  const { loadUsers } = useUserStore();


  useEffect(() => {
    if (isShow) {
        loadUsers(`users?filterWhere[is_visible]==1&filterWhere[status]==${ActiveStatus.ACTIVE}&sort=-created_at`);
    }
  }, [isShow, loadUsers]);
   
}