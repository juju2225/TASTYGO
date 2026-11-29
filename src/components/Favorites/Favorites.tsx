import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useRecipes } from "../../contexts/RecipesContext";
import RecipeCard from "../RecipeCard/RecipeCard";
import "../shopping-list/ShoppingPopup.css";
import "./Favorites.css";

function Favorites() {
	const location = useLocation();
	const navigate = useNavigate();

	const {
		recipes,
		favorites,
		completedRecipes,
		completedRecipeServings,
		removeCompletedRecipe,
		loading,
	} = useRecipes();

	const [recipeToRemove, setRecipeToRemove] = useState<{
		idMeal: string;
		strMeal: string;
	} | null>(null);

	const removeDialogRef = useRef<HTMLDialogElement>(null);

	const favoriteRecipes = recipes.filter(
		(recipe) =>
			favorites.includes(recipe.idMeal) &&
			!completedRecipes.includes(recipe.idMeal),
	);

	const readyToCookRecipes = recipes.filter(
		(recipe) =>
			favorites.includes(recipe.idMeal) &&
			completedRecipes.includes(recipe.idMeal),
	);

	useLayoutEffect(() => {
		if (loading) return;

		const readyCardId = sessionStorage.getItem("favoritesReadyCardId");

		if (readyCardId) {
			const readyCard = document.getElementById(`ready-to-cook-${readyCardId}`);

			if (readyCard) {
				readyCard.scrollIntoView({
					behavior: "instant",
					block: "center",
				});
			}

			sessionStorage.removeItem("favoritesReadyCardId");
			return;
		}

		if (location.hash === "#ready-to-cook") {
			document.getElementById("ready-to-cook")?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
			return;
		}

		const navigationState = location.state as {
			scrollTo?: string;
		} | null;

		if (navigationState?.scrollTo === "top") {
			window.scrollTo({
				top: 0,
				behavior: "instant",
			});
		}
	}, [loading, location.key, location.hash, location.state]);

	useEffect(() => {
		if (recipeToRemove) {
			removeDialogRef.current?.showModal();
		}
	}, [recipeToRemove]);

	function openRecipe(idMeal: string) {
		sessionStorage.setItem("favoritesScrollPosition", String(window.scrollY));

		sessionStorage.setItem("favoritesReadyCardId", idMeal);

		navigate(`/recipe/${idMeal}`, {
			state: {
				from: location.pathname,
				servings: completedRecipeServings[idMeal] ?? 4,
			},
		});
	}

	function handleOpenRemovePopup(
		event: MouseEvent<HTMLButtonElement>,
		recipe: { idMeal: string; strMeal: string },
	) {
		event.stopPropagation();
		setRecipeToRemove(recipe);
	}

	function handleCloseRemovePopup() {
		removeDialogRef.current?.close();
		setRecipeToRemove(null);
	}

	function handleConfirmRemoval() {
		if (!recipeToRemove) return;

		removeCompletedRecipe(recipeToRemove.idMeal);
		handleCloseRemovePopup();
	}

	if (loading) {
		return <p>Loading favorites...</p>;
	}

	return (
		<main className="favorites">
			<h1 className="favorites-heading">My Favorites</h1>

			<section className="favorites-section">
				<h2 className="favorites-section-title">You liked it</h2>

				{favoriteRecipes.length > 0 ? (
					<div className="favorites-grid">
						{favoriteRecipes.map((recipe) => (
							<RecipeCard
								key={recipe.idMeal}
								recipe={recipe}
								showShoppingListButton
							/>
						))}
					</div>
				) : (
					<p className="favorites-message">
						You haven't added any recipes to your favorites yet.
					</p>
				)}
			</section>

			<section className="favorites-section" id="ready-to-cook">
				<h2 className="favorites-section-title">Ready to cook</h2>

				{readyToCookRecipes.length > 0 ? (
					<div className="favorites-grid ready-to-cook-grid">
						{readyToCookRecipes.map((recipe) => (
							<article
								className="ready-to-cook-card"
								id={`ready-to-cook-${recipe.idMeal}`}
								key={recipe.idMeal}
								role="link"
								tabIndex={0}
								aria-label={`Open ${recipe.strMeal} recipe`}
								onClick={() => openRecipe(recipe.idMeal)}
								onKeyDown={(event) => {
									if (event.target !== event.currentTarget) return;

									if (event.key === "Enter" || event.key === " ") {
										event.preventDefault();
										openRecipe(recipe.idMeal);
									}
								}}
							>
								<img
									src={recipe.strMealThumb}
									className="ready-to-cook-image"
									alt={`Photograph of ${recipe.strMeal}`}
									draggable={false}
								/>

								<div className="ready-to-cook-content">
									<h3>{recipe.strMeal}</h3>

									<p>{completedRecipeServings[recipe.idMeal] ?? 4} servings</p>

									<button
										type="button"
										className="ready-to-cook-remove-button"
										onClick={(event) => handleOpenRemovePopup(event, recipe)}
										aria-label={`Remove ${recipe.strMeal} from favorites`}
										title="Remove recipe"
									>
										<i className="bi bi-x-lg" aria-hidden="true" />
									</button>
								</div>
							</article>
						))}
					</div>
				) : (
					<p className="favorites-message">No recipes are ready to cook yet.</p>
				)}
			</section>

			<Link to="/all-recipes" className="featured-all-button">
				All recipes
			</Link>

			{recipeToRemove && (
				<dialog
					ref={removeDialogRef}
					className="shopping-popup"
					aria-labelledby="remove-ready-recipe-title"
					onClose={() => setRecipeToRemove(null)}
				>
					<button
						type="button"
						className="shopping-popup-close"
						aria-label="Close"
						onClick={handleCloseRemovePopup}
					>
						<i className="bi bi-x-lg" aria-hidden="true" />
					</button>

					<h2 id="remove-ready-recipe-title">Remove recipe?</h2>

					<p>{recipeToRemove.strMeal}</p>

					<p>
						Are you sure you want to remove this recipe from your favorites?
					</p>

					<div className="shopping-popup-actions">
						<button type="button" onClick={handleCloseRemovePopup}>
							Cancel
						</button>
						<button type="button" onClick={handleConfirmRemoval}>
							Confirm
						</button>
					</div>
				</dialog>
			)}
		</main>
	);
}

export default Favorites;
