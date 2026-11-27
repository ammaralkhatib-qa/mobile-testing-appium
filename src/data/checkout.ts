export interface ShippingAddress {
  fullName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface PaymentCard {
  cardHolder: string;
  cardNumber: string;
  expirationDate: string;
  securityCode: string;
}

export const shippingAddress: ShippingAddress = {
  fullName: 'Rebecca Winter',
  address1: 'Mandorley 112',
  address2: 'Entrance 1',
  city: 'Truro',
  state: 'Cornwall',
  zip: '89750',
  country: 'United Kingdom',
};

/** Standard public test card number; the demo app never charges anything. */
export const paymentCard: PaymentCard = {
  cardHolder: 'Rebecca Winter',
  cardNumber: '4111111111111111',
  expirationDate: '0330',
  securityCode: '123',
};

export const addressErrors = {
  fullName: 'Please provide your full name.',
  address1: 'Please provide your address.',
  city: 'Please provide your city.',
  zip: 'Please provide your zip',
} as const;

export const PAYMENT_FIELD_ERROR = 'Value looks invalid.';
