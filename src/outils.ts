import type { Produit, Tri, LignePanier, ModeLivraison,  ResumeCommande } from "./types.ts";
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


export function estModeLivraison(valeur: string): valeur is ModeLivraison {
  return valeur === "retrait" || valeur === "domicile";
}

export function calculerSousTotal(panier: LignePanier[]): number {
  let total = 0;
  for (const ligne of panier) {
    total = total + ligne.produit.prix * ligne.quantite;
  }
  return total;
}

export function calculerFraisLivraison(
  panier: LignePanier[],
  mode: ModeLivraison
): number {
  if (panier.length === 0) {
    return 0;
  }
  if (mode === "domicile") {
    return 2000;
  }
  return 0;
}

export function calculerRemisePromo(sousTotal: number, codePromo: string): number {
  const codeNettoye = codePromo.trim().toUpperCase();
  if (codeNettoye === "TERANGA10" && sousTotal > 0) {
    return Math.round(sousTotal * 0.1);
  }
  return 0;
}

export function calculerResumeCommande(
  panier: LignePanier[],
  mode: ModeLivraison,
  codePromo: string
): ResumeCommande {
  const sousTotal = calculerSousTotal(panier);
  const fraisLivraison = calculerFraisLivraison(panier, mode);
  const remise = calculerRemisePromo(sousTotal, codePromo);
  const totalBrut = sousTotal + fraisLivraison - remise;
  const totalFinal = totalBrut > 0 ? totalBrut : 0;

  return {
    sousTotal: sousTotal,
    fraisLivraison: fraisLivraison,
    remise: remise,
    totalFinal: totalFinal,
  };
}