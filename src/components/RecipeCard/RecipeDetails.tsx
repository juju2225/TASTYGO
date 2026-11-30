import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { getRecipeId } from "../../services/recipeService";
import type { Recipe } from "../../types/types";
import countries from "../../data/countries";
import { useRecipes } from "../../contexts/RecipesContext";
import "./RecipeDetails.css";

type RecipeItemKey = `strIngredient${number}` | `strMeasure${number}`;

type ValidRecipeItemKey = Extract<RecipeItemKey, keyof Recipe>;

function RecipeDetails() {
	const { idMeal } = useParams();
	const navigate = useNavigate();
	const location = useLocation();

	const navigationState = location.state as {
		from?: string;
		servings?: number;
	} | null;

	const returnPath =
		navigationState?.from === "/favorites" ? "/favorites" : "/all-recipes";

	const returnLabel =
		returnPath === "/favorites" ? "My favorites" : "All recipes";

	const [idRecipe, setIdRecipe] = useState<Recipe | null>(null);
	const [servings, setServings] = useState(4);

	const { toggleFavorite, isFavorite, recipeServings, setRecipeServings } =
		useRecipes();

	const savedServings = idMeal ? recipeServings[idMeal] : undefined;

	const initialServings = navigationState?.servings ?? savedServings ?? 4;

	useEffect(() => {
		if (!idMeal) return;

		let active = true;

		setIdRecipe(null);
		setServings(initialServings);

		getRecipeId(idMeal)
			.then((data) => {
				if (active) {
					setIdRecipe(data[0] ?? null);
				}
			})
			.catch(() => {
				if (active) {
					setIdRecipe(null);
				}
			});

		return () => {
			active = false;
		};
	}, [idMeal, initialServings]);

	const favorite = idRecipe ? isFavorite(idRecipe.idMeal) : false;

	const flagDetail = countries.find(
		(country) => country.country === idRecipe?.strCountry,
	);

	type Ingredient = {
		ingredient: string;
		measure: string;
	};

	const ingredients: Ingredient[] = [];

	for (let i = 1; i <= 20; i++) {
		const ingredient =
			idRecipe?.[`strIngredient${i}` as ValidRecipeItemKey]?.trim();

		const measure = idRecipe?.[`strMeasure${i}` as ValidRecipeItemKey]?.trim();

		if (ingredient) {
			ingredients.push({
				ingredient,
				measure: measure ?? "",
			});
		}
	}

	const updateServings = (newServings: number) => {
		if (!idRecipe) return;

		const validServings = Math.max(2, newServings);

		setServings(validServings);
		setRecipeServings(idRecipe.idMeal, validServings);
	};

	const calculateMeasure = (measure: string) => {
		const match = measure
			.trim()
			.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)(.*)$/);

		if (!match) {
			return measure;
		}

		const [, rawQuantity, unit] = match;

		let baseQuantity = 0;

		if (rawQuantity.includes("/")) {
			const parts = rawQuantity.split(" ");

			if (parts.length === 2) {
				const [whole, fraction] = parts;
				const [numerator, denominator] = fraction.split("/");

				baseQuantity = Number(whole) + Number(numerator) / Number(denominator);
			} else {
				const [numerator, denominator] = parts[0].split("/");

				baseQuantity = Number(numerator) / Number(denominator);
			}
		} else {
			baseQuantity = Number(rawQuantity.replace(",", "."));
		}

		if (!Number.isFinite(baseQuantity)) {
			return measure;
		}

		const quantity = (baseQuantity / 4) * servings;
		const formattedQuantity = Number(quantity.toFixed(2));

		return `${formattedQuantity}${unit}`;
	};

	return (
		<main className="recipe-details">
			<div className="top-details">
				<div className="top-details-inner">
					<div className="country-details">
						<span aria-hidden="true">{flagDetail?.flag}</span>
						{flagDetail?.country && <p>{flagDetail.country}</p>}
					</div>

					<button
						type="button"
						aria-label={
							favorite
								? `Remove ${idRecipe?.strMeal ?? "recipe"} from favorites`
								: `Add ${idRecipe?.strMeal ?? "recipe"} to favorites`
						}
						aria-pressed={favorite}
						className="favorite-button"
						disabled={!idRecipe}
						onClick={() => {
							if (idRecipe) {
								toggleFavorite(idRecipe.idMeal);
							}
						}}
					>
						<i
							className={`bi ${favorite ? "bi-heart-fill" : "bi-heart"}`}
							aria-hidden="true"
						/>
						{favorite ? "Favorited" : "Favorite"}
					</button>

					<button type="button" onClick={() => window.print()}>
						<i className="bi bi-printer" aria-hidden="true" />
						Print
					</button>

					<button
						type="button"
						className="back-to-recipes-button"
						aria-label={`Back to ${returnLabel}`}
						onClick={() => navigate(returnPath)}
					>
						<i className="bi bi-box-arrow-right" aria-hidden="true" />
					</button>
				</div>
			</div>

			<div className="recipe-details-content">
				<section className="meal-details">
					<div>
						<h1>{idRecipe?.strMeal ?? "Loading..."}</h1>

						<h2>{`Ingredients for ${servings} people`}</h2>

						<div className="servings-buttons">
							<button
								type="button"
								className="btn btn-outline-secondary"
								aria-label="Decrease servings"
								disabled={servings <= 2}
								onClick={() => updateServings(servings - 1)}
							>
								<i className="bi bi-dash-lg" aria-hidden="true" />
							</button>

							<button
								type="button"
								className="btn btn-outline-secondary"
								aria-label="Increase servings"
								onClick={() => updateServings(servings + 1)}
							>
								<i className="bi bi-plus-lg" aria-hidden="true" />
							</button>
						</div>

						<ul className="ingredients-list">
							{ingredients.map((ingredient) => (
								<li key={ingredient.ingredient}>
									{ingredient.measure
										? `${ingredient.ingredient} : ${calculateMeasure(ingredient.measure)}`
										: ingredient.ingredient}
								</li>
							))}
						</ul>
					</div>

					<img
						src={idRecipe?.strMealThumb}
						alt={idRecipe?.strMeal ? `Prepared ${idRecipe.strMeal}` : ""}
					/>
				</section>

				<section className="recipe-instructions">
					<h2>Preparation</h2>
					<p>{idRecipe?.strInstructions}</p>
				</section>

				<Link to={returnPath} className="btn btn-primary">
					{returnLabel}
				</Link>
			</div>
		</main>
	);
}

export default RecipeDetails;
