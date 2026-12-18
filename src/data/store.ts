export const productTypes = {
  plaquette: 'Plaquette',
  pins: 'Pins',
} as const;

export type ProductType = keyof typeof productTypes;

export type Product = {
  type: ProductType;
  /** Année de l’édition. */
  year: number;
  /** Chemin de l’original sous public-original/. Le WebP est publié dans public/. */
  image: string;
  /** Quantité encore en stock. */
  stock: number;
  /** Prix en euros. */
  price: number;
};

export const products: Product[] = [
  {
    type: 'plaquette',
    year: 2024,
    image: 'media/plaquettes/2024/img_6212-239.jpg',
    stock: 0,
    price: 10,
  },
];
