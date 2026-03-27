export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string | null;
  featured: boolean;
  active: boolean;
};

export type BasketItem = {
  product: Product;
  quantity: number;
};

export type OrderListItem = {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  type: "DELIVERY" | "PICKUP";
  status: "PENDING" | "PREPARING" | "PREPARED";
  address: string | null;
  note: string | null;
  total: number;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: {
      id: string;
      name: string;
      category: string;
      image: string | null;
    };
  }>;
};
