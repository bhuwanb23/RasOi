export interface RecipeIngredient {
  name: string;                 // display name; may differ from FoodItem.name
  foodItemId?: string | null;   // FoodItem slug during authoring; seed rewrites to integer FK in SQLite
  qty: string;                  // display text, e.g. "2 medium"
  quantityG?: number;           // optional grams for scoring/impact
  required: boolean;
}
export interface Recipe {
  slug: string;
  name: string;
  nameTamil?: string;
  cuisine: 'south-indian';
  timeMin: number;
  servings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  tags: string[];
  vegetarian: boolean;
  source: 'curated' | 'gemini'; // 'gemini' has never been used in this build
}
