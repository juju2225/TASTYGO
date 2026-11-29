import type {
	Recipe,
	ShoppingIngredient,
	ShoppingIngredientRef,
	ShoppingRecipe,
} from "../types/types";

type RecipeIngredient = {
	name: string;
	measure: string;
	source: ShoppingIngredientRef;
};

type NormalizedMeasure = {
	quantity: number;
	unit: string;
};

type ParsedMeasure = {
	quantity: number;
	unit: string;
};

type IngredientQuantity = {
	quantity: number;
	unit: string | null;
	status: "reliable" | "ignored" | "incompatible";
};

type IngredientGroup = {
	name: string;
	quantity: number | null;
	unit: string | null;
	hasReliableQuantity: boolean;
	hasUnreliableQuantity: boolean;
	sources: ShoppingIngredientRef[];
};

const unitConversions: Record<string, { unit: string; factor: number }> = {
	kg: { unit: "g", factor: 1000 },
	kilogram: { unit: "g", factor: 1000 },
	kilograms: { unit: "g", factor: 1000 },
	g: { unit: "g", factor: 1 },
	gram: { unit: "g", factor: 1 },
	grams: { unit: "g", factor: 1 },
	l: { unit: "ml", factor: 1000 },
	liter: { unit: "ml", factor: 1000 },
	liters: { unit: "ml", factor: 1000 },
	litre: { unit: "ml", factor: 1000 },
	litres: { unit: "ml", factor: 1000 },
	cl: { unit: "ml", factor: 10 },
	centiliter: { unit: "ml", factor: 10 },
	centiliters: { unit: "ml", factor: 10 },
	centilitre: { unit: "ml", factor: 10 },
	centilitres: { unit: "ml", factor: 10 },
	ml: { unit: "ml", factor: 1 },
	milliliter: { unit: "ml", factor: 1 },
	milliliters: { unit: "ml", factor: 1 },
	millilitre: { unit: "ml", factor: 1 },
	millilitres: { unit: "ml", factor: 1 },
};

const vagueUnits = [
	"tbsp",
	"tbs",
	"tbsps",
	"tablespoon",
	"tablespoons",
	"tsp",
	"tsps",
	"teaspoon",
	"teaspoons",
	"pinch",
	"pinches",
	"dash",
	"dashes",
	"drizzle",
	"drizzles",
	"handful",
	"handfuls",
	"splash",
	"splashes",
	"cuillere a soupe",
	"cuilleres a soupe",
	"cuillere a cafe",
	"cuilleres a cafe",
	"pincee",
	"pincees",
	"filet",
	"filets",
	"poignee",
	"poignees",
	"trait",
	"traits",
];

export function getRecipeIngredients(recipe: Recipe): RecipeIngredient[] {
	const ingredients: RecipeIngredient[] = [];

	for (let ingredientIndex = 1; ingredientIndex <= 20; ingredientIndex++) {
		const name = recipe[`strIngredient${ingredientIndex}` as keyof Recipe];
		const measure = recipe[`strMeasure${ingredientIndex}` as keyof Recipe];

		if (typeof name !== "string" || name.trim() === "") {
			continue;
		}

		ingredients.push({
			name: name.trim(),
			measure: typeof measure === "string" ? measure.trim() : "",
			source: {
				idMeal: recipe.idMeal,
				ingredientIndex: ingredientIndex - 1,
			},
		});
	}

	return ingredients;
}

export function isVagueMeasure(measure: string): boolean {
	const normalizedMeasure = measure
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");

	if (normalizedMeasure === "") {
		return true;
	}

	const vaguePatterns = [
		/^to taste$/,
		/^as needed$/,
		/^as required$/,
		/^a pinch$/,
		/^pinch(es)?$/,
		/^a dash$/,
		/^dash(es)?$/,
		/^a drizzle$/,
		/^drizzle(s)?$/,
		/^some$/,
		/^a little$/,
		/^little$/,
		/^a handful$/,
		/^handful(s)?$/,
		/^a splash$/,
		/^splash(es)?$/,
	];

	return vaguePatterns.some((pattern) => pattern.test(normalizedMeasure));
}

export function parseMeasure(measure: string): ParsedMeasure | null {
	const normalizedMeasure = measure.trim().toLowerCase();

	if (!normalizedMeasure || isVagueMeasure(normalizedMeasure)) {
		return null;
	}

	const match = normalizedMeasure.match(
		/^(\d+(?:\.\d+)?|\d+\/\d+|\d+\s+\d+\/\d+)\s*(.*)$/,
	);

	if (!match) {
		return null;
	}

	const quantityText = match[1];
	const unit = match[2].trim();

	let quantity: number;

	if (quantityText.includes(" ")) {
		const [wholeNumber, fraction] = quantityText.split(" ");
		const [numerator, denominator] = fraction.split("/");

		if (Number(denominator) === 0) {
			return null;
		}

		quantity = Number(wholeNumber) + Number(numerator) / Number(denominator);
	} else if (quantityText.includes("/")) {
		const [numerator, denominator] = quantityText.split("/");

		if (Number(denominator) === 0) {
			return null;
		}

		quantity = Number(numerator) / Number(denominator);
	} else {
		quantity = Number(quantityText);
	}

	if (!Number.isFinite(quantity)) {
		return null;
	}

	return {
		quantity,
		unit,
	};
}

export function scaleMeasure(measure: string, servings: number): string {
	const normalizedMeasure = measure.trim();

	if (isVagueMeasure(normalizedMeasure) || servings < 2) {
		return normalizedMeasure;
	}

	const parsedMeasure = parseMeasure(normalizedMeasure);

	if (!parsedMeasure) {
		return normalizedMeasure;
	}

	const scaledQuantity = parsedMeasure.quantity * (servings / 4);

	return `${Number(scaledQuantity.toFixed(2))}${
		parsedMeasure.unit ? ` ${parsedMeasure.unit}` : ""
	}`;
}

export function normalizeMeasure(measure: string): NormalizedMeasure | null {
	const parsedMeasure = parseMeasure(measure);

	if (!parsedMeasure?.unit) {
		return null;
	}

	const conversion = unitConversions[parsedMeasure.unit.toLowerCase()];

	if (!conversion) {
		return null;
	}

	return {
		quantity: parsedMeasure.quantity * conversion.factor,
		unit: conversion.unit,
	};
}

function normalizeIngredientName(name: string): string {
	return name
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/\s+/g, " ");
}

function isVagueUnit(unit: string): boolean {
	const normalizedUnit = unit
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/\.$/, "")
		.replace(/\s+/g, " ")
		.trim();

	return vagueUnits.includes(normalizedUnit);
}

function getIngredientQuantity(
	measure: string,
	servings: number,
): IngredientQuantity {
	if (isVagueMeasure(measure)) {
		return {
			quantity: 0,
			unit: null,
			status: "ignored",
		};
	}

	const scaledMeasure = scaleMeasure(measure, servings);
	const parsedMeasure = parseMeasure(scaledMeasure);

	if (!parsedMeasure) {
		return {
			quantity: 0,
			unit: null,
			status: "incompatible",
		};
	}

	if (isVagueUnit(parsedMeasure.unit)) {
		return {
			quantity: 0,
			unit: null,
			status: "ignored",
		};
	}

	if (parsedMeasure.unit === "") {
		return {
			quantity: parsedMeasure.quantity,
			unit: null,
			status: "reliable",
		};
	}

	const normalizedMeasure = normalizeMeasure(scaledMeasure);

	if (!normalizedMeasure) {
		return {
			quantity: 0,
			unit: null,
			status: "incompatible",
		};
	}

	return {
		quantity: normalizedMeasure.quantity,
		unit: normalizedMeasure.unit,
		status: "reliable",
	};
}

export function getShoppingIngredients(
	shoppingRecipes: ShoppingRecipe[],
	recipes: Recipe[],
): ShoppingIngredient[] {
	const ingredientGroups = new Map<string, IngredientGroup>();

	for (const shoppingRecipe of shoppingRecipes) {
		const recipe = recipes.find(
			(item) => item.idMeal === shoppingRecipe.idMeal,
		);

		if (!recipe) {
			continue;
		}

		const recipeIngredients = getRecipeIngredients(recipe);

		for (const ingredient of recipeIngredients) {
			const normalizedName = normalizeIngredientName(ingredient.name);
			const ingredientQuantity = getIngredientQuantity(
				ingredient.measure,
				shoppingRecipe.servings,
			);

			const existingGroup = ingredientGroups.get(normalizedName);

			if (!existingGroup) {
				ingredientGroups.set(normalizedName, {
					name: ingredient.name,
					quantity:
						ingredientQuantity.status === "reliable"
							? ingredientQuantity.quantity
							: null,
					unit:
						ingredientQuantity.status === "reliable"
							? ingredientQuantity.unit
							: null,
					hasReliableQuantity: ingredientQuantity.status === "reliable",
					hasUnreliableQuantity: ingredientQuantity.status !== "reliable",
					sources: [ingredient.source],
				});

				continue;
			}

			existingGroup.sources.push(ingredient.source);

			if (ingredientQuantity.status !== "reliable") {
				existingGroup.hasUnreliableQuantity = true;
				continue;
			}

			if (!existingGroup.hasReliableQuantity) {
				existingGroup.quantity = ingredientQuantity.quantity;
				existingGroup.unit = ingredientQuantity.unit;
				existingGroup.hasReliableQuantity = true;
				continue;
			}

			if (existingGroup.unit !== ingredientQuantity.unit) {
				existingGroup.hasUnreliableQuantity = true;
				continue;
			}

			existingGroup.quantity =
				(existingGroup.quantity ?? 0) + ingredientQuantity.quantity;
		}
	}

	return Array.from(ingredientGroups.values()).map((group) => {
		const canDisplayQuantity =
			group.hasReliableQuantity && !group.hasUnreliableQuantity;

		return {
			name: group.name,
			quantity: canDisplayQuantity
				? Number((group.quantity ?? 0).toFixed(2))
				: null,
			unit: canDisplayQuantity ? group.unit : null,
			checked: false,
			sources: group.sources,
		};
	});
}
