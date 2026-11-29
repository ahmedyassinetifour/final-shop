export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  previous_price?: number;
  stock: number;
  featured: boolean;
  category: string;
  category_id?: string | null;
  images: string[];
};

export type CartLine = { product: Product; quantity: number };
export type View = 'home' | 'products' | 'product' | 'contact' | 'page';
