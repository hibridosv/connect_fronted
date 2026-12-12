'use client';
import { Dropdown } from '@/components/dropDown/Dropdown';
import { DropdownDivider } from '@/components/dropDown/DropdownDivider';
import { DropdownItem } from '@/components/dropDown/DropdownItem';
import { NothingHere } from '@/components/NothingHere';
import SkeletonTable from '@/components/skeleton/skeleton-table';
import useUserStore from '@/stores/UserStore';
import useConfigStore from '@/stores/configStore';
import { canEditUser, canManageUser } from '@/app/settings/utils';
import useModalStore from '@/stores/modalStorage';
import useTempStorage from '@/stores/useTempStorage';
import { BiLoader } from 'react-icons/bi';
import { FiSettings } from 'react-icons/fi';
import { ActiveStatus } from '@/services/enums';

interface UsersTableProps {
  showAll: boolean;
  onForcePasswordChange: (userId: string, mustChange: boolean) => Promise<boolean>;
}

export function UsersTable({ showAll, onForcePasswordChange }: UsersTableProps) {
  const { users, loading, deleting, saving } = useUserStore();
  const { setElement } = useTempStorage();
  const { openModal } = useModalStore();
  const { role: currentRole, user: currentUser } = useConfigStore();

  if (!users && loading) return <SkeletonTable rows={6} columns={4} />;
  if (!users) return null;

  const data = users?.data ?? users;
  if (!data || data.length === 0) return <NothingHere text="No se encontraron usuarios" />;

  const filteredUsers = showAll ? data : data.filter((u: any) => u.status !== ActiveStatus.INACTIVE);

  const handleAction = (user: any, modal: string) => {
    if (user.status === ActiveStatus.INACTIVE) return;
    setElement(modal, user);
    openModal(modal);
  };

  const getDisplayEmail = (email: string) => {
    const asteriskIndex = email?.lastIndexOf('*') ?? -1;
    return asteriskIndex === -1 ? email : email.slice(asteriskIndex + 1);
  };

  return (
    <div className="relative overflow-x-auto bg-bg-content rounded-lg shadow-sm border border-bg-subtle">
      <table className="w-full text-sm text-left table-fixed">
        <thead className="text-xs text-text-base uppercase bg-bg-subtle/60">
          <tr className="border-b-2 border-bg-subtle">
            <th scope="col" className="px-2 py-3 font-bold tracking-wider border-r border-bg-subtle">Nombre</th>
            <th scope="col" className="px-2 py-3 font-bold tracking-wider border-r border-bg-subtle">Email</th>
            <th scope="col" className="px-2 py-3 font-bold tracking-wider border-r border-bg-subtle text-center">Rol</th>
            <th scope="col" className="px-2 py-3 font-bold tracking-wider text-center w-16">Acc.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-bg-subtle">
          {filteredUsers.map((user: any) => {
            const manageable = canManageUser(currentRole ?? '', currentUser?.id, user);
            const editable = canEditUser(currentRole ?? '', currentUser?.id, user);
            // solo Root, y no sobre sí mismo ni sobre otro Root (lo mismo que valida connect)
            const canForcePassword = currentRole === 'Root' && user.id !== currentUser?.id && user.roles?.[0]?.name !== 'Root';
            return (
            <tr
              key={user.id}
              className={`transition-colors duration-150 odd:bg-bg-subtle/40 hover:bg-bg-subtle divide-x divide-bg-subtle text-text-base ${user.status === ActiveStatus.INACTIVE ? 'opacity-50 bg-danger/10' : ''}`}
            >
              <td className="px-2 py-1 font-medium truncate">
                {user.name}
                {user.must_change_password && <span className="ml-2 text-xs font-normal text-warning" title="Debe cambiar su contraseña al iniciar sesión">(cambio de password pendiente)</span>}
              </td>
              <td className="px-2 py-1 truncate">{getDisplayEmail(user.email)}</td>
              <td className="px-2 py-1 uppercase text-center">{user.roles?.[0]?.name}</td>
              <td className="px-2 py-1 text-center">
                {deleting ? (
                  <BiLoader className="animate-spin mx-auto" />
                ) : (
                  <Dropdown label={<FiSettings size={16} />}>
                    <DropdownItem disabled={user.status === ActiveStatus.INACTIVE || !editable} onClick={() => handleAction(user, 'editUser')}>Editar</DropdownItem>
                    <DropdownItem disabled={user.status === ActiveStatus.INACTIVE || !editable} onClick={() => handleAction(user, 'editUserPassword')}>Cambiar password</DropdownItem>
                    {canForcePassword && (
                      <DropdownItem disabled={user.status === ActiveStatus.INACTIVE || saving} onClick={() => onForcePasswordChange(user.id, !user.must_change_password)}>
                        {user.must_change_password ? 'Quitar cambio obligatorio de password' : 'Obligar cambio de password'}
                      </DropdownItem>
                    )}
                    <DropdownItem disabled={user.status === ActiveStatus.INACTIVE || !manageable} onClick={() => handleAction(user, 'editUserRole')}>Cambiar rol</DropdownItem>
                    <DropdownDivider />
                    <DropdownItem disabled={user.status === ActiveStatus.INACTIVE || !manageable} onClick={() => handleAction(user, 'deleteUser')}>
                      <span className="text-danger font-semibold">Eliminar</span>
                    </DropdownItem>
                  </Dropdown>
                )}
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
