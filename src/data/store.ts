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
    year: 2027,
    image: 'media/store/2027/plaquette.jpg',
    stock: 50,
    price: 10,
  },
  {
    type: 'pins',
    year: 2027,
    image: 'media/store/2027/pins.jpg',
    stock: 50,
    price: 5,
  },
  {
    type: 'plaquette',
    year: 2026,
    image: 'media/store/2026/plaquette.jpg',
    stock: 5,
    price: 10,
  },
  {
    type: 'plaquette',
    year: 2025,
    image: 'media/store/2025/plaquette.jpg',
    stock: 10,
    price: 10,
  },
  {
    type: 'plaquette',
    year: 2024,
    image: 'media/store/2024/plaquette.jpg',
    stock: 0,
    price: 10,
  },
];
