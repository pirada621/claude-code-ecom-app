export type ProductListItem = {
  id: number;
  name: string;
  price: string | number | null;
  /** Discounted price; `null` when the product is not on sale. */
  salePrice: string | number | null;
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

export type CategorySummary = ProductCategory & {
  productCount: number;
  /** Main image of the category's first product, or `null` when it has none. */
  imageName: string | null;
};

export type ProductColor = {
  name: string;
  /** CSS color as `#rrggbb`, used to paint the swatch. */
  hex: string;
};

export type ProductDetail = {
  id: number;
  name: string;
  description: string | null;
  price: string | number | null;
  salePrice: string | number | null;
  stockQuantity: number;
  /** Selectable colors, default first; empty when the product has no color choice. */
  colors: ProductColor[];
  category: ProductCategory | null;
  images: Array<{
    id: number;
    imageName: string;
    createdAt: string | Date | null;
  }>;
};
