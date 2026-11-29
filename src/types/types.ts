export type Letters = string[];

export type GetRecipes = (letter: string) => Promise<{ meals: Recipe[] }>;

export type RecipesRequest = ReturnType<GetRecipes>[];

export type GetAllRecipes = () => Promise<Recipe[]>;

export type Recipe = {
	dateModified: string | null;
	idMeal: string;
	strArea: string;
	strCategory: string;
	strCountry: string;
	strCreativeCommonsConfirmed: string | null;
	strImageSource: string | null;

	strIngredient1: string;
	strIngredient2: string;
	strIngredient3: string;
	strIngredient4: string;
	strIngredient5: string;
	strIngredient6: string;
	strIngredient7: string;
	strIngredient8: string;
	strIngredient9: string;
	strIngredient10: string;
	strIngredient11: string;
	strIngredient12: string;
	strIngredient13: string;
	strIngredient14: string;
	strIngredient15: string;
	strIngredient16: string;
	strIngredient17: string;
	strIngredient18: string;
	strIngredient19: string;
	strIngredient20: string;

	strInstructions: string;
	strMeal: string;
	strMealAlternate: string | null;
	strMealThumb: string;

	strMeasure1: string;
	strMeasure2: string;
	strMeasure3: string;
	strMeasure4: string;
	strMeasure5: string;
	strMeasure6: string;
	strMeasure7: string;
	strMeasure8: string;
	strMeasure9: string;
	strMeasure10: string;
	strMeasure11: string;
	strMeasure12: string;
	strMeasure13: string;
	strMeasure14: string;
	strMeasure15: string;
	strMeasure16: string;
	strMeasure17: string;
	strMeasure18: string;
	strMeasure19: string;
	strMeasure20: string;

	strSource: string;
	strTags: string | null;
	strYoutube: string | null;
};

export type Countries = {
	country: string;
	flag: string;
}[];

export type RecipeCards = {
	recipe: Recipe;
	flag?:
		| {
				country: string;
				flag: string;
		  }
		| undefined;
	showShoppingListButton?: boolean;
};

export type NavBarProps = {
	recipeUser: (val: string) => void;
};

export type checkBoxFilterProps = {
	checkBoxFilter: (valBox: string) => void;
	selectedCountry: string[];
	resetCountries: () => void;

	checkBoxDishes: (valDish: string) => void;
	selectedDishes: string[];
	resetDishes: () => void;

	checkBoxDesserts: (valDessert: string) => void;
	selectedDesserts: string[];
	resetDesserts: () => void;

	checkBoxAllergens: (valAllergen: string) => void;
	selectedAllergens: string[];
	resetAllergens: () => void;
};

export type ShoppingIngredientRef = {
	idMeal: string;
	ingredientIndex: number;
};

export type ShoppingIngredient = {
	name: string;
	quantity: number | null;
	unit: string | null;
	checked: boolean;
	sources: ShoppingIngredientRef[];
};

export type ShoppingRecipe = {
	idMeal: string;
	servings: number;
	checkedIngredients: number[];
};

export type RecipesContextType = {
	recipes: Recipe[];
	loading: boolean;
	error: string | null;
	favorites: string[];
	toggleFavorite: (idMeal: string) => void;
	isFavorite: (idMeal: string) => boolean;
	recipeServings: Record<string, number>;
	getRecipeServings: (idMeal: string) => number;
	setRecipeServings: (idMeal: string, servings: number) => void;
	shoppingList: ShoppingRecipe[];
	completedRecipes: string[];
	completedRecipeServings: Record<string, number>;
	addToShoppingList: (idMeal: string, servings: number) => boolean;
	removeFromShoppingList: (idMeal: string) => void;
	removeCompletedRecipe: (idMeal: string) => void;
	toggleShoppingIngredientGroup: (
		ingredients: ShoppingIngredientRef[],
	) => boolean;
	isShoppingIngredientGroupChecked: (
		ingredients: ShoppingIngredientRef[],
	) => boolean;
	hasCheckedShoppingIngredients: () => boolean;
	isInShoppingList: (idMeal: string) => boolean;
	isCompleted: (idMeal: string) => boolean;
};
