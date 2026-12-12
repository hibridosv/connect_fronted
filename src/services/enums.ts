// payment_type de ticket_orders, quotes, remission_notes, cash_bills y credits_payments, y pay_method_types.iden
// (connect: HasPaymentType, TicketOrder::PAYMENT_*)
// payment_type de ticket_orders, quotes, remission_notes, cash_bills y credits_payments, y pay_method_types.iden
// (connect: HasPaymentType, TicketOrder::PAYMENT_*)
export enum PaymentType {
  OTHER = 0,
  CASH = 1,
  CARD = 2, // tarjeta de débito o crédito
  TRANSFER = 3, // transferencia o depósito bancario
  CHECK = 4,
  CREDIT = 5, // venta al crédito
  BTC = 6,
  MIXED = 7, // efectivo y otro medio en el mismo cobro
}

export enum PaymentTypeNames {
  CASH = "Efectivo",
  CARD = "Tarjeta",
  TRANSFER = "Transferencia",
  CHECK = "Cheque",
  CREDIT = "Credito",
  BTC = "BTC",
  MIXED = "Mixto",
  OTHER = "Otro",
}

// tipo de documento (connect: InvoiceType::TYPE_*, columna `type` de invoice_types). Solo los cuatro que usa pulse para mostrar nombres.
export enum DocumentTypes {
  NONE = 0,
  TICKET = 1,
  INVOICE = 2,
  FISCAL_CREDIT = 3,
}

export enum DocumentTypesNames {
  NONE = "Ninguno",
  TICKET = 'Ticket',
  INVOICE = "Factura",
  FISCAL_CREDIT = "Credito Fiscal",
}


  // price_type de prices y de las líneas (connect: Price::PRICE_TYPE_*)
  export enum TypeOfPrice {
    NORMAL = 1,
    WHOLESALE = 2,
    PROMOTION = 3,
  }

  // canal de WhatsApp del chatbot de clientes (connect: ChatbotSetting::CHANNEL_*)
  export enum ChatbotChannel {
    META = 1,
    EVOLUTION = 2,
  }

// estado de ticket_orders, quotes y remission_notes (connect: HasOrderStatus, TicketOrder::STATUS_*)
export enum OrderStatus {
  IN_PROCESS = 1, // abierta por un usuario
  SAVED = 2, // guardada, nadie la tiene abierta
  PAID = 3,
  CANCELED = 4,
  ON_HOLD = 5, // facturada temporalmente; en remission_notes: pasada a una orden para facturar
  DELETED = 6, // eliminada con registro
}

// order_type de ticket_orders, quotes y remission_notes (connect: HasOrderType).
// Los valores 1 a 3 se llaman distinto en productos y en restaurante: cada módulo usa su nombre.
export enum OrderType {
  // productos
  SALE = 1,
  CONSIGNMENT = 2,
  ECOMMERCE = 3,
  // restaurante (mismos valores)
  QUICK_SALE = 1,
  TABLE_SERVICE = 2,
  DELIVERY = 3,
  // iguales en los dos sistemas
  EXCLUDED_SUBJECT = 4, // sujeto excluido
  SHIPPING_NOTE = 8, // nota de envío
  CREDIT_CHARGE = 9, // documento de interés y mora de un crédito
}

// delivery_type de ticket_orders, quotes y remission_notes (connect: HasDeliveryType).
// El 2 y el 3 significan cosas distintas en productos y en restaurante: cada módulo usa su nombre.
// No es el catálogo de chatbot_orders ni de los pedidos públicos (2 domicilio, 3 retiro / para llevar).
export enum DeliveryType {
  // productos
  HERE = 1, // aquí
  HOME = 2, // domicilio
  PICKUP = 3, // retiro en tienda
  // restaurante (mismos valores, otro significado)
  DINE_IN = 1, // comer aquí
  TAKEOUT = 2, // para llevar
  RESTAURANT_DELIVERY = 3, // delivery
}

// product_type de products y de las líneas de orden, cotización, remisión y pedido del chatbot
// (connect: HasProductType, Product::PRODUCT_TYPE_*)
export enum ProductType {
  PRODUCT = 1, // mueve inventario
  SERVICE = 2, // no mueve inventario
  COMPOUND = 3, // compuesto (receta, "Relacionado" en pantalla): descuenta sus componentes
}

// status de las líneas de orden (ticket_products, ticket_temp_products, quotes_products y remission_note_products)
// (connect: HasProductLineStatus). No es el de la orden: aquí pagado es 2 y anulado 3.
export enum ProductLineStatus {
  NOT_COUNTED = 0, // descontado del inventario pero fuera de reportes de venta (nota de envío, sujeto excluido)
  IN_PROCESS = 1,
  PAID = 2,
  CANCELED = 3,
  DELETED = 4, // eliminado con registro (ya se había mandado a cocina)
}

// operation_type de las líneas de orden, cotización, remisión y pedido del chatbot (connect: HasOperationType)
export enum OperationType {
  TAXED = 1, // gravado
  EXEMPT = 2, // exento
  NOT_SUBJECT = 3, // no sujeto
}

// ticket_products_attributes.show_station: estado de la línea en la pantalla de cocina
// (connect: TicketProductAttributes::SHOW_STATION_*)
export enum ProductStationStatus {
  NONE = 0,
  SHOWING = 1,
  DONE = 2,
  DELETED = 3, // se muestra como eliminado
}

// ticket_orders.active_station: la orden se muestra en la pantalla de cocina (connect: TicketOrder::ACTIVE_STATION_*)
export enum ActiveStation {
  OFF = 0,
  ON = 1,
}

// status de credits_receivables y credits_payables (connect: HasCreditBalanceStatus).
// Pasa a pagada cuando el saldo llega a cero y vuelve a pendiente si se elimina un abono.
export enum CreditBalanceStatus {
  PAID = 0, // saldo en cero
  PENDING = 1, // con saldo
}

// status de credits_installments (connect: CreditsInstallment::STATUS_*)
export enum InstallmentStatus {
  PENDING = 1,
  PARTIAL = 2,
  PAID = 3,
  WAIVED = 4, // condonada
  RESTRUCTURED = 5, // cerrada al reestructurar; conserva lo que se le pagó
}

// modality de credits_receivables (connect: CreditsReceivables::MODALITY_*)
export enum CreditModality {
  FREE = 1, // abonos libres
  INSTALLMENTS = 2, // por cuotas
}

// frequency de los planes de cuotas (connect: InstallmentCalculator::FREQUENCY_*)
export enum CreditFrequency {
  DAILY = 1,
  WEEKLY = 2,
  BIWEEKLY = 3, // cada 15 días
  MONTHLY = 4,
}

// interest_method de credit_settings y credits_receivables (connect: InstallmentCalculator::INTEREST_*)
export enum InterestMethod {
  NONE = 0,
  SIMPLE = 1, // interés fijo sobre el monto inicial
  DECLINING = 2, // sobre saldo (sistema francés)
}

// late_fee_type de credit_settings y credits_receivables (connect: HasLateFeeType)
export enum LateFeeType {
  NONE = 0, // sin mora
  FIXED = 1, // monto fijo por cuota vencida
  PERCENT = 2, // porcentaje de la cuota vencida
}

// account_type de credits_payments (connect: CreditsPayments::ACCOUNT_*)
export enum CreditAccountType {
  RECEIVABLE = 1, // cuenta por cobrar
  PAYABLE = 2, // cuenta por pagar
}

// status de las tablas que solo distinguen activo e inactivo (connect: HasActiveStatus, Product::STATUS_ACTIVE).
// El 0 es "eliminado", "inhabilitado" o "invalidado" según la tabla: connect no borra, pasa el registro a 0.
// Ojo: products.status llega como texto ("1"), se compara con == y nunca con ===.
export enum ActiveStatus {
  INACTIVE = 0,
  ACTIVE = 1,
}
