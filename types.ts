
export interface Merchant {
  id: string;
  name: string;
  email: string;
  phone: string;
  store_slug: string;
  upi_id: string;
  created_at: string;
}

export interface Product {
  id: string;
  merchant_id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  stock: number;
  category: string;
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED'
}

export interface Order {
  id: string;
  merchant_id: string;
  customer_name: string;
  customer_phone: string;
  total_amount: number;
  payment_status: PaymentStatus;
  items: OrderItem[];
  created_at: string;
}

export interface OrderItem {
  id: string;
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface CartItem extends Product {
  quantity: number;
}
