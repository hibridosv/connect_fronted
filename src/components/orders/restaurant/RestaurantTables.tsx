'use client';

import ordersStore from '@/stores/orders/ordersStore';
import useTempStorage from '@/stores/useTempStorage';
import { useEffect } from 'react';
import { TableCard } from './TableCard';
import { OrderType } from '@/services/enums';

export function RestaurantTables() {
  const { order, tables } = ordersStore();
  const { setElement, getElement } = useTempStorage();
  const selectedTables = getElement('selectedTables');
  const serviceType: number = getElement('serviceType');
  const selectedTable: number = getElement('selectedTable');


  useEffect(() => {
    if (!tables) return;
    if (!selectedTables) {
      const principalLocation = tables.find((location: any) => location.is_principal === 1);
      setElement('selectedTables', principalLocation?.tables);
    } else {
      const activeZone = tables.find((location: any) =>
        location.id === selectedTables[0]?.restaurant_table_location_id
      );
      if (activeZone) {
        setElement('selectedTables', activeZone.tables);
      }
    }
    // eslint-disable-next-line
  }, [tables]);

  if (order?.invoiceproducts || serviceType != OrderType.TABLE_SERVICE || !selectedTables || selectedTable) return <></>;

  const activeZoneId = selectedTables[0]?.restaurant_table_location_id;

  return (
    <div className="w-full px-3 py-1 animate-fade-in">
      {Array.isArray(tables) && tables.length > 1 && (
        <div className="flex gap-1 mb-5 bg-bg-subtle/50 p-1 rounded-lg">
          {tables.map((record: any) => {
            const isActive = record.id == activeZoneId;
            return (
              <button key={record.id}
                className={` flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all duration-100
                  ${isActive  ? 'bg-primary text-text-inverted shadow-sm' : 'text-text-muted hover:text-text-base hover:bg-bg-content' } `}
                onClick={() => setElement('selectedTables', record.tables)} >
                {record.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-4">
        {Array.isArray(selectedTables) && selectedTables.map((record: any) => (
          <TableCard
            key={record?.id}
            record={record}
          />
        ))}
      </div>
    </div>
  );
}
