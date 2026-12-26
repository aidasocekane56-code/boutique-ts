import type { Produit } from "./types.ts";

export const catalogue: readonly Produit[] = [
  {
    id: 1,
    nom: "Boubou brodé",
    prix: 25000,
    stock: 8,
    categorie: "vetements",
  },
  {
    id: 2,
    nom: "Sac en wax",
    prix: 9500,
    stock: 4,
    categorie: "accessoires",
  },
  {
    id: 3,
    nom: "Panier tressé",
    prix: 6000,
    stock: 0,
    categorie: "maison",
  },
  {
    id: 4,
    nom: "Sandales en cuir",
    prix: 15000,
    stock: 6,
    categorie: "chaussures",
  },
  {
    id: 5,
    nom: "Chemise lin Dakar",
    prix: 18000,
    stock: 5,
    categorie: "vetements",
  },
];
