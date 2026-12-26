export type Categorie = "toutes" | "vetements" | "chaussures" | "accessoires" | "maison";

export type CategorieProduit = Exclude<Categorie, "toutes">;

export type Produit = {
  readonly id: number;
  nom: string;
  prix: number;
  stock: number;
  categorie: CategorieProduit;
  image?: string;
};

export type ArticlePanier = {
  readonly produitId: number;
  nom: string;
  prixUnitaire: number;
  quantite: number;
};