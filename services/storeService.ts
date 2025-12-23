
import { Merchant, Product, Order, PaymentStatus } from '../types';

// Mocking Local Storage as a DB
const STORAGE_KEYS = {
  MERCHANTS: 'bharatstore_merchants',
  PRODUCTS: 'bharatstore_products',
  ORDERS: 'bharatstore_orders',
  CURRENT_USER: 'bharatstore_current_user'
};

const getFromStorage = <T,>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const saveToStorage = <T,>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const authService = {
  getCurrentUser: (): Merchant | null => {
    return getFromStorage<Merchant | null>(STORAGE_KEYS.CURRENT_USER, null);
  },
  login: (email: string): Merchant => {
    const merchants = getFromStorage<Merchant[]>(STORAGE_KEYS.MERCHANTS, []);
    let merchant = merchants.find(m => m.email === email);
    if (!merchant) {
      // Auto-register for demo purposes
      merchant = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        name: email.split('@')[0],
        phone: '9876543210',
        store_slug: email.split('@')[0].toLowerCase(),
        upi_id: `${email.split('@')[0]}@okaxis`,
        created_at: new Error().stack! // Just a dummy string
      };
      merchants.push(merchant);
      saveToStorage(STORAGE_KEYS.MERCHANTS, merchants);
    }
    saveToStorage(STORAGE_KEYS.CURRENT_USER, merchant);
    return merchant;
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const productService = {
  getMerchantProducts: (merchantId: string): Product[] => {
    const allProducts = getFromStorage<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    return allProducts.filter(p => p.merchant_id === merchantId);
  },
  getStoreProducts: (slug: string): Product[] => {
    const merchants = getFromStorage<Merchant[]>(STORAGE_KEYS.MERCHANTS, []);
    const merchant = merchants.find(m => m.store_slug === slug);
    if (!merchant) return [];
    return productService.getMerchantProducts(merchant.id);
  },
  addProduct: (product: Omit<Product, 'id'>): Product => {
    const products = getFromStorage<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    const newProduct = { ...product, id: Math.random().toString(36).substr(2, 9) };
    products.push(newProduct);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    return newProduct;
  }
};

export const orderService = {
  getMerchantOrders: (merchantId: string): Order[] => {
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    return orders.filter(o => o.merchant_id === merchantId).sort((a,b) => b.created_at.localeCompare(a.created_at));
  },
  createOrder: (order: Omit<Order, 'id' | 'created_at' | 'payment_status'>): Order => {
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    const newOrder: Order = {
      ...order,
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      created_at: new Date().toISOString(),
      payment_status: PaymentStatus.PENDING
    };
    orders.push(newOrder);
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
    return newOrder;
  },
  updatePayment: (orderId: string, status: PaymentStatus): void => {
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].payment_status = status;
      saveToStorage(STORAGE_KEYS.ORDERS, orders);
    }
  }
};

export const getStoreBySlug = (slug: string): Merchant | undefined => {
  const merchants = getFromStorage<Merchant[]>(STORAGE_KEYS.MERCHANTS, []);
  return merchants.find(m => m.store_slug === slug);
};
