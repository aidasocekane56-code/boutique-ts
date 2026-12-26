import type { ArticlePanier, Produit } from "./types.ts";

export function ajouterAuPanier(
  panier: readonly ArticlePanier[],
  produit: Produit
): ArticlePanier[] {
  if (produit.stock <= 0) {
    return [...panier];
  }

  const existant = panier.find((article) => article.produitId === produit.id);

  if (existant) {
    if (existant.quantite >= produit.stock) {
      return [...panier];
    }

    return panier.map((article) =>
      article.produitId === produit.id
        ? { ...article, quantite: article.quantite + 1 }
        : article
    );
  }

  const nouvelArticle: ArticlePanier = {
    produitId: produit.id,
    nom: produit.nom,
    prixUnitaire: produit.prix,
    quantite: 1,
  };

  return [...panier, nouvelArticle];
}

export function retirerDuPanier(
  panier: readonly ArticlePanier[],
  produitId: number
): ArticlePanier[] {
  return panier
    .map((article) =>
      article.produitId === produitId
        ? { ...article, quantite: article.quantite - 1 }
        : article
    )
    .filter((article) => article.quantite > 0);
}

export function calculerNombreArticles(panier: readonly ArticlePanier[]): number {
  return panier.reduce((total, article) => total + article.quantite, 0);
}

export function calculerTotalPanier(panier: readonly ArticlePanier[]): number {
  return panier.reduce(
    (total, article) => total + article.prixUnitaire * article.quantite,
    0
  );
}