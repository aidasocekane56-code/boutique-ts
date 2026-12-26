import type { LignePanier, Produit } from "./types.ts";

// Ces fonctions ne modifient jamais le tableau reçu : elles en renvoient un nouveau.
export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find(function (l) {
    return l.produit.id === idProduit;
  });
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {
  if (quantiteDans(panier, produit.id) >= produit.stock) {
    return panier;
  }

  const existe = panier.some(function (ligne) {
    return ligne.produit.id === produit.id;
  });

  if (existe) {
    return panier.map(function (ligne) {
      if (ligne.produit.id === produit.id) {
        return {
          produit: ligne.produit,
          quantite: ligne.quantite + 1,
        };
      }
      return ligne;
    });
  }

  return [...panier, { produit: produit, quantite: 1 }];
}
// export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
//   const existe = panier.some((ligne) => ligne.produit.id === produit.id);
//   if (!existe) {
//     return [...panier, { produit, quantite: 1 }];
//   }
//   return panier.map((ligne) =>
//     ligne.produit.id === produit.id ? { ...ligne, quantite: ligne.quantite + 1 } : ligne,
//   );
// }

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}
// Partie13
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  delta: number
): LignePanier[] {
  let ligneTrouvee: LignePanier | undefined = undefined;

  for (let i = 0; i < panier.length; i = i + 1) {
    if (panier[i].produit.id === idProduit) {
      ligneTrouvee = panier[i];
      break;
    }
  }

  if (!ligneTrouvee) {
    return panier;
  }

  const nouvelleQuantite = ligneTrouvee.quantite + delta;

  if (nouvelleQuantite <= 0) {
    return retirerDuPanier(panier, idProduit);
  }

  if (nouvelleQuantite > ligneTrouvee.produit.stock) {
    return panier;
  }

  return panier.map(function (ligne) {
    if (ligne.produit.id === idProduit) {
      return {
        produit: ligne.produit,
        quantite: nouvelleQuantite,
      };
    }
    return ligne;
  });
}