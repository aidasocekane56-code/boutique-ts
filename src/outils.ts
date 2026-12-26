import type { Produit, Tri } from "./types.ts";
const formateur = new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" });

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits.slice();
    case "prix-croissant":
      return produits.toSorted(function (a, b) {
        return a.prix - b.prix;
      });
    case "prix-decroissant":
      return produits.toSorted(function (a, b) {
        return b.prix - a.prix;
      });
    case "nom":
      return produits.toSorted(function (a, b) {
        return a.nom.localeCompare(b.nom, "fr");
      });
  }
}