export enum PaymentType {
  efectivo = 1,
  tarjeta = 2,
  tranferencia = 3,
  cheque = 4,
  credito = 5,
  btc = 6,
  mixto = 7,
  otro = 0,
}


export enum PaymentTypeNames {
  efectivo = "Efectivo",
  tarjeta = "Tarjeta",
  tranferencia = "Transferencia",
  cheque = "Cheque",
  credito = "Credito",
  btc = "BTC",
  mixto = "Mixto",
  otro = "Otro",
}

export enum DocumentTypes {
  ninguno = 0,
  ticket = 1,
  factura = 2,
  creditoFiscal = 3,
}

export enum DocumentTypesNames {
  ninguno = "Ninguno",
  ticket = 'Ticket',
  factura = "Factura",
  creditoFiscal = "Credito Fiscal",
}


  export enum TypeOfPrice {
    normal = 1,
    wholesaler = 2,
    promotion = 3,
  }

  // canal de WhatsApp del chatbot de clientes (connect: ChatbotSetting::CHANNEL_*)
  export enum ChatbotChannel {
    meta = 1,
    evolution = 2,
  }
