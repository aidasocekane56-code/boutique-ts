import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, trierProduits, calculerResumeCommande, estModeLivraison, panierVersTexte, texteVersPanier, preferencesVersTexte, texteVersPreferences } from "./outils.ts";
import { ajouterAuPanier, nombreArticles, retirerDuPanier, totalPanier, quantiteDans, changerQuantite,} from "./panier.ts";
import type { LignePanier, Produit, Tri, ModeLivraison  } from "./types.ts";

// 1. Récupérer les éléments de la page. querySelector peut renvoyer null : on vérifie une fois pour toutes.
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const filtreTri = trouver<HTMLSelectElement>("#tri");
const selectLivraison = trouver<HTMLSelectElement>("#livraison");
const champPromo = trouver<HTMLInputElement>("#code-promo");
const boutonPromo = trouver<HTMLButtonElement>("#appliquer-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneLivraison = trouver<HTMLElement>("#frais-livraison");
const zoneRemise = trouver<HTMLElement>("#remise");
const CLE_PANIER_STORAGE = "boutique-panier";
const CLE_PREFERENCES_STORAGE = "boutique-preferences";
let modeLivraisonActuel: ModeLivraison = "retrait";
let codePromoActif = "";


// 2. L'état de l'application : le contenu du panier
let panier: LignePanier[] = [];
const textePanierStocke = localStorage.getItem(CLE_PANIER_STORAGE);
panier = texteVersPanier(textePanierStocke, catalogue);
// pour le selecteur filtrecatégorie
let triActuel: Tri = "aucun";

function sauvegarderPreferences(): void {
  localStorage.setItem(
    CLE_PREFERENCES_STORAGE,
    preferencesVersTexte(modeLivraisonActuel, codePromoActif)
  );
}


// 3. Le catalogue
function creerCarte(produit: Produit): HTMLElement {
  const dejaDansPanier = quantiteDans(panier, produit.id);
  const reste = produit.stock - dejaDansPanier;

  const carte = document.createElement("article");
  carte.className = "carte";

  const texteStock = document.createElement("p");
  texteStock.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    texteStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    texteStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else if (reste <= 3) {
    texteStock.textContent = "Plus que " + reste + " disponible(s)";
    bouton.textContent = "Ajouter au panier";
    bouton.disabled = false;
  } else {
    texteStock.textContent = "En stock : " + reste;
    bouton.textContent = "Ajouter au panier";
    bouton.disabled = false;
  }

  bouton.addEventListener("click", function () {
    panier = ajouterAuPanier(panier, produit);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  const textePreferencesStockees = localStorage.getItem(CLE_PREFERENCES_STORAGE);
const preferencesChargees = texteVersPreferences(textePreferencesStockees);
modeLivraisonActuel = preferencesChargees.livraison;
codePromoActif = preferencesChargees.codePromo;
selectLivraison.value = modeLivraisonActuel;
champPromo.value = codePromoActif;

function afficherCatalogue(): void {
  const texteRecherche = champRecherche.value.trim().toLowerCase();
  const categorieChoisie = filtreCategorie.value;

  const produitsFiltres = catalogue.filter(function (produit) {
    const correspondNom = produit.nom.toLowerCase().includes(texteRecherche);
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    return correspondNom && correspondCategorie;
  });

  const produitsTries = trierProduits(produitsFiltres, triActuel);

  if (produitsTries.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }

  zoneCatalogue.replaceChildren(...produitsTries.map(creerCarte));
}
  


  // Garde tes éléments existants (nom, prix, etc.) et ajoute texteStock + bouton
  carte.append(texteStock, bouton);
  return carte;
}
// etape16
  function sauvegarderPanier(): void {
  localStorage.setItem(CLE_PANIER_STORAGE, panierVersTexte(panier));
}

// function creerCarte(produit: Produit): HTMLElement {
//   const carte = document.createElement("article");
//   carte.className = "carte";

//   const titre = document.createElement("h3");
//   titre.textContent = produit.nom;

//   const prix = document.createElement("p");
//   prix.className = "prix";
//   prix.textContent = formatPrix(produit.prix);

//   const bouton = document.createElement("button");
//   bouton.type = "button";
//   if (produit.stock === 0) {
//     bouton.textContent = "Épuisé";
//     bouton.disabled = true;
//   } else {
//     bouton.textContent = "Ajouter au panier";
//     bouton.addEventListener("click", () => {
//       panier = ajouterAuPanier(panier, produit);
//       afficherPanier();
//     });
//   }

//   carte.append(titre, prix, bouton);
//   return carte;
// }
filtreTri.addEventListener("change", function () {
  if (estTri(filtreTri.value)) {
    triActuel = filtreTri.value;
    afficherCatalogue();
  }
});
function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  return catalogue.filter((p) => {
    const bonneCategorie = categorie === "toutes" || p.categorie === categorie;
    const bonNom = p.nom.toLowerCase().includes(texte);
    return bonneCategorie && bonNom;
  });
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  const produitsTries = trierProduits(produits, triActuel);
  if (produitsTries.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }
  zoneCatalogue.replaceChildren(...produitsTries.map(creerCarte));
  // if (produits.length === 0) {
  //   zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
  //   return;
  // }
  // zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

// 4. Le panier
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  li.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.textContent = "Retirer";
retirer.addEventListener("click", function () {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  const moins = document.createElement("button");
moins.type = "button";
moins.textContent = "-";
moins.addEventListener("click", function () {
  panier = changerQuantite(panier, ligne.produit.id, -1);
  afficherPanier();
  afficherCatalogue();
});

const plus = document.createElement("button");
plus.type = "button";
plus.textContent = "+";
plus.disabled = ligne.quantite >= ligne.produit.stock;
plus.addEventListener("click", function () {
  panier = changerQuantite(panier, ligne.produit.id, 1);
  afficherPanier();
  afficherCatalogue();
});

li.append(moins, plus, retirer);
return li;


}
function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  const estVide = panier.length === 0;
  messagePanierVide.hidden = !estVide;
  boutonViderPanier.disabled = estVide;
 //  mise à jour de panier-vide, lignes-panier et compteur 

  const resume = calculerResumeCommande(
    panier,
    modeLivraisonActuel,
    codePromoActif
  );

  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneLivraison.textContent = formatPrix(resume.fraisLivraison);
  zoneRemise.textContent =
    resume.remise > 0 ? "- " + formatPrix(resume.remise) : formatPrix(0);
  zoneTotal.textContent = formatPrix(resume.totalFinal); 
}

boutonViderPanier.addEventListener("click", function () {
  const confirme = window.confirm("Vider le panier ?");
  if (!confirme) {
    return;
  }
  panier = [];
  sauvegarderPanier();
  afficherPanier();
  afficherCatalogue();
});

// 5. Les filtres : on réaffiche le catalogue à chaque saisie ou changement de catégorie
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
// Met à jour le mode de livraison et recalcule le panier
selectLivraison.addEventListener("change", function () {
  if (estModeLivraison(selectLivraison.value)) {
    modeLivraisonActuel = selectLivraison.value;
    sauvegarderPreferences();
    afficherPanier();
  }
});

// Vérifie le code promo TERANGA10 puis met à jour l'affichage
boutonPromo.addEventListener("click", function () {
  const saisie = champPromo.value.trim().toUpperCase();
  if (saisie === "TERANGA10") {
    codePromoActif = saisie;
    sauvegarderPreferences()
    messagePromo.textContent = "Code TERANGA10 appliqué (-10 % sur le sous-total).";
  } else {
    codePromoActif = "";
    messagePromo.textContent = "Code promo invalide.";
  }
  ;
  afficherPanier();
});

afficherCatalogue();
afficherPanier();
