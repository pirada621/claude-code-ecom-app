export type ProductListItem = {
  id: number;
  name: string;
  price: string | number | null;
  mainImageName: string | null;
};

export type ProductListResult = {
  items: ProductListItem[];
  totalItems: number;
  page: number;
  pageSize: 12;
  totalPages: number;
};

export type ProductCategory = {
  id: number;
  name: string;
};

export type ProductDetail = {
  id: number;
  name: string;
  description: string | null;
  price: string | number | null;
  category: ProductCategory | null;
  images: Array<{
    id: number;
    imageName: string;
    createdAt: string | Date | null;
  }>;
};
