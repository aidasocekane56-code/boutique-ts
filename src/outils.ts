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

type LignePanierStockee = {
  id: number;
  quantite: number;
};

// Transforme le panier en JSON léger (id et quantite uniquement)
export function panierVersTexte(panier: LignePanier[]): string {
  const lignesStockees: LignePanierStockee[] = [];

  for (let i = 0; i < panier.length; i = i + 1) {
    const ligne = panier[i];
    lignesStockees.push({
      id: ligne.produit.id,
      quantite: ligne.quantite,
    });
  }

  return JSON.stringify(lignesStockees);
}

// Recharge le panier en sécurité depuis le texte JSON stocké dans localStorage
export function texteVersPanier(
  texte: string | null,
  catalogue: readonly Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  let donneeBrute: unknown;

  try {
    donneeBrute = JSON.parse(texte);
  } catch (_erreur) {
    return [];
  }

  if (!Array.isArray(donneeBrute)) {
    return [];
  }

  const panierRecharge: LignePanier[] = [];

  for (let i = 0; i < donneeBrute.length; i = i + 1) {
    const element: unknown = donneeBrute[i];

    if (typeof element !== "object" || element === null) {
      continue;
    }

    const objetLigne = element as Record<string, unknown>;
    const idLigne = objetLigne["id"];
    const quantiteLigne = objetLigne["quantite"];

    if (typeof idLigne !== "number" || typeof quantiteLigne !== "number") {
      continue;
    }

    if (!Number.isInteger(quantiteLigne) || quantiteLigne <= 0) {
      continue;
    }

    let produitTrouve: Produit | null = null;

    for (let j = 0; j < catalogue.length; j = j + 1) {
      if (catalogue[j].id === idLigne) {
        produitTrouve = catalogue[j];
        break;
      }
    }

    if (produitTrouve === null || produitTrouve.stock <= 0) {
      continue;
    }

    const quantiteValide =
      quantiteLigne > produitTrouve.stock ? produitTrouve.stock : quantiteLigne;

    let indexExistant = -1;

    for (let k = 0; k < panierRecharge.length; k = k + 1) {
      if (panierRecharge[k].produit.id === produitTrouve.id) {
        indexExistant = k;
        break;
      }
    }

    if (indexExistant === -1) {
      panierRecharge.push({
        produit: produitTrouve,
        quantite: quantiteValide,
      });
    } else {
      const somme = panierRecharge[indexExistant].quantite + quantiteValide;
      panierRecharge[indexExistant].quantite =
        somme > produitTrouve.stock ? produitTrouve.stock : somme;
    }
  }

  return panierRecharge;
}


export interface PreferencesStockees {
  livraison: ModeLivraison;
  codePromo: string;
}

export function preferencesVersTexte(
  livraison: ModeLivraison,
  codePromo: string
): string {
  const preferences: PreferencesStockees = {
    livraison: livraison,
    codePromo: codePromo,
  };
  return JSON.stringify(preferences);
}

export function texteVersPreferences(
  texte: string | null
): PreferencesStockees {
  const parDefaut: PreferencesStockees = {
    livraison: "retrait",
    codePromo: "",
  };

  if (texte === null) {
    return parDefaut;
  }

  let donneeBrute: unknown;
  try {
    donneeBrute = JSON.parse(texte);
  } catch {
    return parDefaut;
  }

  if (typeof donneeBrute !== "object" || donneeBrute === null) {
    return parDefaut;
  }

  const objet = donneeBrute as Record<string, unknown>;
  let livraison: ModeLivraison = "retrait";
  if (typeof objet.livraison === "string" && estModeLivraison(objet.livraison)) {
    livraison = objet.livraison;
  }

  let codePromo = "";
  if (typeof objet.codePromo === "string") {
    codePromo = objet.codePromo;
  }

  return {
    livraison: livraison,
    codePromo: codePromo,
  };
}