export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
};

export type CatalogProps = {
  products: Product[];
};
