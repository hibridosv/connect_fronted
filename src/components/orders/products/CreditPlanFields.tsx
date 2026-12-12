'use client';
import { frequencyName } from "@/components/accounts/utils";
import { useCreditPlanLogic } from "@/hooks/accounts/useCreditPlanLogic";
import { useCashAccountLogic } from "@/hooks/cash/useCashAccountLogic";
import { formatDateAsDMY } from "@/lib/date-formats";
import { numberToMoney } from "@/lib/utils";
import cashAccountStore from "@/stores/cash/cashAccountStore";
import useConfigStore from "@/stores/configStore";
import { useEffect } from "react";
import { UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { CreditModality, PaymentType } from '@/services/enums';

export interface CreditPlanFieldsI {
  register: UseFormRegister<any>;
  watch: UseFormWatch<any>;
  setValue: UseFormSetValue<any>;
  total: number;
}

export function CreditPlanFields({ register, watch, setValue, total }: CreditPlanFieldsI) {
  const { system } = useConfigStore();
  useCashAccountLogic();
  const { accounts } = cashAccountStore();
  const credit = watch('credit') ?? {};
  const { settings, enabled, frequencies, plan, planError, simulating, templates } = useCreditPlanLogic(credit, total);

  const applyTemplate = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    setValue('credit.frequency', String(template.frequency));
    setValue('credit.installments_count', template.installments_count);
  };

  useEffect(() => {
    if (enabled && settings) {
      setValue('credit.modality', String(CreditModality.FREE));
      setValue('credit.frequency', String(frequencies[frequencies.length - 1] ?? ''));
      setValue('credit.installments_count', Math.min(3, settings.max_installments));
      setValue('credit.down_payment_type', String(PaymentType.CASH));
    }
  }, [enabled, settings, frequencies, setValue]);

  if (!enabled || !settings) return null;

  const installments = plan?.installments ?? [];
  const last = installments[installments.length - 1];

  return (
    <div className="mt-4 space-y-3 text-sm">
      <div className="flex justify-center gap-6">
        <label className="flex items-center gap-2 clickeable">
          <input type="radio" value={CreditModality.FREE} {...register('credit.modality')} /> Libre (abonos)
        </label>
        <label className="flex items-center gap-2 clickeable">
          <input type="radio" value={CreditModality.INSTALLMENTS} {...register('credit.modality')} /> Por cuotas
        </label>
      </div>

      {credit.modality === String(CreditModality.INSTALLMENTS) && <>
        {templates.length > 0 && <div>
          <label htmlFor="credit_template" className="input-label">Plantilla</label>
          <select id="credit_template" className="input-select" defaultValue="" onChange={(event) => applyTemplate(event.target.value)}>
            <option value="">Elegir plantilla (opcional)</option>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
        </div>}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="credit_frequency" className="input-label">Frecuencia</label>
            <select id="credit_frequency" className="input-select" {...register('credit.frequency')}>
              {frequencies.map((option) => <option key={option} value={option}>{frequencyName(option)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="credit_count" className="input-label">Cuotas (máx. {settings.max_installments})</label>
            <input id="credit_count" type="number" min={1} max={settings.max_installments} className="input" {...register('credit.installments_count')} />
          </div>
          <div>
            <label htmlFor="credit_first_due_date" className="input-label">Primera cuota (opcional)</label>
            <input id="credit_first_due_date" type="date" className="input" {...register('credit.first_due_date')} />
          </div>
          <div>
            <label htmlFor="credit_down_payment" className="input-label">Prima</label>
            <input id="credit_down_payment" type="number" step="any" min={0} className="input" {...register('credit.down_payment')} />
          </div>
          {Number(credit.down_payment) > 0 && <div>
            <label htmlFor="credit_down_payment_type" className="input-label">Pago de la prima</label>
            <select id="credit_down_payment_type" className="input-select" {...register('credit.down_payment_type')}>
              <option value={PaymentType.CASH}>Efectivo</option>
              <option value={PaymentType.CARD}>Tarjeta</option>
              <option value={PaymentType.TRANSFER}>Transferencia</option>
              <option value={PaymentType.CHECK}>Cheque</option>
              <option value={PaymentType.BTC}>BTC</option>
              <option value={PaymentType.OTHER}>Otro</option>
            </select>
          </div>}
          {Number(credit.down_payment) > 0 && credit.down_payment_type !== String(PaymentType.CASH) && <div>
            <label htmlFor="credit_cash_account" className="input-label">Cuenta</label>
            <select id="credit_cash_account" className="input-select" {...register('credit.cash_accounts_id')}>
              {accounts?.map((account: any) => <option key={account.id} value={account.id}>{account.account} | {account.bank}</option>)}
            </select>
          </div>}
        </div>

        <div className="rounded-lg border border-bg-subtle bg-bg-subtle/40 p-3">
          {simulating && <span className="text-text-muted">Calculando plan...</span>}
          {!simulating && planError && <span className="text-danger">{planError}</span>}
          {!simulating && plan && <>
            <div className="font-semibold text-text-base">
              {installments.length} cuota(s) de {numberToMoney(plan.installment_amount, system)}
            </div>
            <div className="text-text-muted">
              Primera {formatDateAsDMY(installments[0]?.due_date)} · última {formatDateAsDMY(last?.due_date)}
            </div>
            <div className="text-text-muted">
              {Number(plan.interest_total) > 0 && <>Interés {numberToMoney(plan.interest_total, system)} · </>}
              Total a pagar {numberToMoney(Number(plan.down_payment) + Number(plan.total_amount), system)}
            </div>
          </>}
        </div>
      </>}
    </div>
  );
}
