export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isPremium: boolean;
  exp?: number;
}

export interface Message {
  id: string;
  text: string;
  user: {
    id: string;
    name: string;
    avatar: string;
    isPremium: boolean;
  };
  timestamp: string;
}

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}
