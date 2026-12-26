import type { Categorie, Produit } from "./types.ts";

export const CATALOGUE_INITIAL: readonly Produit[] = [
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

export function formatPrix(montant: number): string {
  return `${montant.toLocaleString("fr-FR")} F CFA`;
}

export function filtrerCatalogue(
  produits: readonly Produit[],
  recherche: string,
  categorie: Categorie
): Produit[] {
  const terme = recherche.trim().toLowerCase();

  return produits.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;
    const correspondRecherche =
      terme.length === 0 || produit.nom.toLowerCase().includes(terme);

    return correspondCategorie && correspondRecherche;
  });
}