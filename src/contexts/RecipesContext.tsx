import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type {
	Recipe,
	RecipesContextType,
	ShoppingIngredientRef,
	ShoppingRecipe,
} from "../types/types";
import getAllRecipes from "../services/recipeService";

const RecipesContext = createContext<RecipesContextType | undefined>(undefined);

interface RecipesProviderProps {
	children: ReactNode;
}

function loadStringArray(key: string): string[] {
	try {
		const savedData = localStorage.getItem(key);
		const parsed = savedData ? JSON.parse(savedData) : [];

		return Array.isArray(parsed) &&
			parsed.every((item) => typeof item === "string")
			? parsed
			: [];
	} catch {
		return [];
	}
}

function loadNumberRecord(key: string): Record<string, number> {
	try {
		const savedData = localStorage.getItem(key);
		const parsed: unknown = savedData ? JSON.parse(savedData) : {};

		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			return {};
		}

		return Object.fromEntries(
			Object.entries(parsed)
				.filter((entry): entry is [string, number] => {
					const [id, servings] = entry;

					return (
						id.trim() !== "" &&
						typeof servings === "number" &&
						Number.isFinite(servings)
					);
				})
				.map(([id, servings]) => [id, Math.max(2, Math.floor(servings))]),
		);
	} catch {
		return {};
	}
}

function loadShoppingList(): ShoppingRecipe[] {
	try {
		const savedData = localStorage.getItem("shoppingList");
		const parsed = savedData ? JSON.parse(savedData) : [];

		if (!Array.isArray(parsed)) return [];

		return parsed
			.filter(
				(item) =>
					item &&
					typeof item.idMeal === "string" &&
					Array.isArray(item.checkedIngredients),
			)
			.map((item) => ({
				idMeal: item.idMeal,
				servings:
					typeof item.servings === "number" && Number.isFinite(item.servings)
						? Math.max(2, Math.floor(item.servings))
						: 4,
				checkedIngredients: item.checkedIngredients.filter(
					(index: unknown) =>
						typeof index === "number" &&
						Number.isInteger(index) &&
						index >= 0 &&
						index < 20,
				),
			}))
			.slice(0, 8);
	} catch {
		return [];
	}
}

function getIngredientIndexes(recipe: Recipe): number[] {
	return Array.from({ length: 20 }, (_, index) => index).filter((index) => {
		const ingredient = recipe[`strIngredient${index + 1}` as keyof Recipe];

		return typeof ingredient === "string" && ingredient.trim() !== "";
	});
}

export function RecipesProvider({ children }: RecipesProviderProps) {
	const [recipes, setRecipes] = useState<Recipe[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const [favorites, setFavorites] = useState<string[]>(() =>
		loadStringArray("favorites"),
	);

	const [recipeServings, setRecipeServingsState] = useState<
		Record<string, number>
	>(() => loadNumberRecord("recipeServings"));

	const [shoppingList, setShoppingList] = useState<ShoppingRecipe[]>(() =>
		loadShoppingList(),
	);

	const [completedRecipes, setCompletedRecipes] = useState<string[]>(() =>
		loadStringArray("completedRecipes"),
	);

	const [completedRecipeServings, setCompletedRecipeServings] = useState<
		Record<string, number>
	>(() => loadNumberRecord("completedRecipeServings"));

	useEffect(() => {
		let active = true;

		getAllRecipes()
			.then((data) => {
				if (active) {
					setRecipes(data);
				}
			})
			.catch(() => {
				if (active) {
					setError("Unable to load recipes");
				}
			})
			.finally(() => {
				if (active) {
					setLoading(false);
				}
			});

		return () => {
			active = false;
		};
	}, []);

	useEffect(() => {
		localStorage.setItem("favorites", JSON.stringify(favorites));
	}, [favorites]);

	useEffect(() => {
		localStorage.setItem("recipeServings", JSON.stringify(recipeServings));
	}, [recipeServings]);

	useEffect(() => {
		localStorage.setItem("shoppingList", JSON.stringify(shoppingList));
	}, [shoppingList]);

	useEffect(() => {
		localStorage.setItem("completedRecipes", JSON.stringify(completedRecipes));
	}, [completedRecipes]);

	useEffect(() => {
		localStorage.setItem(
			"completedRecipeServings",
			JSON.stringify(completedRecipeServings),
		);
	}, [completedRecipeServings]);

	const toggleFavorite = (idMeal: string) => {
		setFavorites((previousFavorites) =>
			previousFavorites.includes(idMeal)
				? previousFavorites.filter((id) => id !== idMeal)
				: [...previousFavorites, idMeal],
		);
	};

	const isFavorite = (idMeal: string) => favorites.includes(idMeal);

	const getRecipeServings = (idMeal: string) => recipeServings[idMeal] ?? 4;

	const setRecipeServings = (idMeal: string, servings: number) => {
		const validServings = Math.max(2, Math.floor(servings));

		setRecipeServingsState((previousServings) => ({
			...previousServings,
			[idMeal]: validServings,
		}));
	};

	const hasCheckedShoppingIngredients = () =>
		shoppingList.some((item) => item.checkedIngredients.length > 0);

	const addToShoppingList = (idMeal: string, servings: number) => {
		if (
			shoppingList.some((item) => item.idMeal === idMeal) ||
			shoppingList.length >= 8
		) {
			return false;
		}

		const validServings = Math.max(2, Math.floor(servings));

		setShoppingList((previousShoppingList) => [
			...previousShoppingList,
			{
				idMeal,
				servings: validServings,
				checkedIngredients: [],
			},
		]);

		setFavorites((previousFavorites) =>
			previousFavorites.filter((id) => id !== idMeal),
		);

		setCompletedRecipes((previousCompleted) =>
			previousCompleted.filter((id) => id !== idMeal),
		);

		setCompletedRecipeServings((previousServings) => {
			const updatedServings = { ...previousServings };
			delete updatedServings[idMeal];
			return updatedServings;
		});

		return true;
	};

	const removeFromShoppingList = (idMeal: string) => {
		setShoppingList((previousShoppingList) =>
			previousShoppingList.filter((item) => item.idMeal !== idMeal),
		);

		setFavorites((previousFavorites) =>
			previousFavorites.includes(idMeal)
				? previousFavorites
				: [...previousFavorites, idMeal],
		);
	};

	const removeCompletedRecipe = (idMeal: string) => {
		setFavorites((previousFavorites) =>
			previousFavorites.filter((id) => id !== idMeal),
		);

		setCompletedRecipes((previousCompleted) =>
			previousCompleted.filter((id) => id !== idMeal),
		);

		setCompletedRecipeServings((previousServings) => {
			const updatedServings = { ...previousServings };
			delete updatedServings[idMeal];
			return updatedServings;
		});
	};

	const isShoppingIngredientGroupChecked = (
		ingredients: ShoppingIngredientRef[],
	) => {
		if (ingredients.length === 0) return false;

		return ingredients.every((ingredient) => {
			const shoppingRecipe = shoppingList.find(
				(item) => item.idMeal === ingredient.idMeal,
			);

			return shoppingRecipe?.checkedIngredients.includes(
				ingredient.ingredientIndex,
			);
		});
	};

	const toggleShoppingIngredientGroup = (
		ingredients: ShoppingIngredientRef[],
	): boolean => {
		if (ingredients.length === 0) return false;

		const shouldCheck = !isShoppingIngredientGroupChecked(ingredients);

		const updatedShoppingList = shoppingList.map((item) => {
			const ingredientIndexes = ingredients
				.filter((ingredient) => ingredient.idMeal === item.idMeal)
				.map((ingredient) => ingredient.ingredientIndex);

			if (ingredientIndexes.length === 0) return item;

			return {
				...item,
				checkedIngredients: shouldCheck
					? [...new Set([...item.checkedIngredients, ...ingredientIndexes])]
					: item.checkedIngredients.filter(
							(index) => !ingredientIndexes.includes(index),
						),
			};
		});

		const allIngredientsChecked = updatedShoppingList.every((item) => {
			const recipe = recipes.find((recipe) => recipe.idMeal === item.idMeal);

			if (!recipe) return false;

			return getIngredientIndexes(recipe).every((index) =>
				item.checkedIngredients.includes(index),
			);
		});

		const hasIngredients = updatedShoppingList.some((item) => {
			const recipe = recipes.find((recipe) => recipe.idMeal === item.idMeal);

			return recipe && getIngredientIndexes(recipe).length > 0;
		});

		if (
			updatedShoppingList.length > 0 &&
			hasIngredients &&
			allIngredientsChecked
		) {
			const completedIds = updatedShoppingList.map((item) => item.idMeal);

			setFavorites((previousFavorites) => [
				...new Set([...previousFavorites, ...completedIds]),
			]);

			setCompletedRecipes((previousCompleted) => [
				...new Set([...previousCompleted, ...completedIds]),
			]);

			setCompletedRecipeServings((previousServings) => ({
				...previousServings,
				...Object.fromEntries(
					updatedShoppingList.map((item) => [item.idMeal, item.servings]),
				),
			}));

			setShoppingList([]);
			return true;
		}

		setShoppingList(updatedShoppingList);
		return false;
	};

	const isInShoppingList = (idMeal: string) =>
		shoppingList.some((item) => item.idMeal === idMeal);

	const isCompleted = (idMeal: string) => completedRecipes.includes(idMeal);

	return (
		<RecipesContext.Provider
			value={{
				recipes,
				loading,
				error,
				favorites,
				toggleFavorite,
				isFavorite,
				recipeServings,
				getRecipeServings,
				setRecipeServings,
				shoppingList,
				completedRecipes,
				completedRecipeServings,
				addToShoppingList,
				removeFromShoppingList,
				removeCompletedRecipe,
				toggleShoppingIngredientGroup,
				isShoppingIngredientGroupChecked,
				hasCheckedShoppingIngredients,
				isInShoppingList,
				isCompleted,
			}}
		>
			{children}
		</RecipesContext.Provider>
	);
}

export function useRecipes() {
	const context = useContext(RecipesContext);

	if (context === undefined) {
		throw new Error("useRecipes must be used within a RecipesProvider");
	}

	return context;
}
