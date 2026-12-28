export type Product = {
  id: string;
  name: string;
  binomialName: string;
  price: number;
  /** Path on this application, such as "/images/orchid.jpeg". */
  imagePath: string;
  wateringsPerWeek: number;
  fertilizerType: string;
};
