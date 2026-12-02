export interface ProductItem {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  unitString?: string;
  categoryId?: number | string | null;
  categoryName?: string;
}

export interface ProductCategory {
  id: number | string;
  name: string;
  isActive?: boolean;
}
