import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, trierProduits } from "./outils.ts";
import { ajouterAuPanier, nombreArticles, retirerDuPanier, totalPanier, quantiteDans, changerQuantite,} from "./panier.ts";
import type { LignePanier, Produit, Tri  } from "./types.ts";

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


// 2. L'état de l'application : le contenu du panier
let panier: LignePanier[] = [];
// pour le selecteur filtrecatégorie
let triActuel: Tri = "aucun";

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
    afficherPanier();
    afficherCatalogue();
  });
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
}

boutonViderPanier.addEventListener("click", function () {
  const confirme = window.confirm("Vider le panier ?");
  if (!confirme) {
    return;
  }
  panier = [];
  afficherPanier();
  afficherCatalogue();
});

// 5. Les filtres : on réaffiche le catalogue à chaque saisie ou changement de catégorie
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherCatalogue();
afficherPanier();
