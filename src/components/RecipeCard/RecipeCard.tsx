import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import type { RecipeCards } from "../../types/types";
import { useRecipes } from "../../contexts/RecipesContext";
import "../shopping-list/ShoppingPopup.css";
import "./RecipeCard.css";

function RecipeCard({
	recipe,
	flag,
	showShoppingListButton = false,
}: RecipeCards) {
	const navigate = useNavigate();
	const location = useLocation();

	const {
		toggleFavorite,
		isFavorite,
		getRecipeServings,
		setRecipeServings,
		addToShoppingList,
		hasCheckedShoppingIngredients,
	} = useRecipes();

	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const [isWarningOpen, setIsWarningOpen] = useState(false);
	const [servings, setServings] = useState("4");
	const [pendingServings, setPendingServings] = useState<number | null>(null);
	const [message, setMessage] = useState("");

	const dialogRef = useRef<HTMLDialogElement>(null);
	const warningDialogRef = useRef<HTMLDialogElement>(null);

	const favorite = isFavorite(recipe.idMeal);

	useEffect(() => {
		if (isPopupOpen) {
			dialogRef.current?.showModal();
		}
	}, [isPopupOpen]);

	useEffect(() => {
		if (isWarningOpen) {
			warningDialogRef.current?.showModal();
		}
	}, [isWarningOpen]);

	function handleOpenPopup() {
		setServings(String(getRecipeServings(recipe.idMeal)));
		setMessage("");
		setIsPopupOpen(true);
	}

	function handleClosePopup() {
		dialogRef.current?.close();
		setIsPopupOpen(false);
	}

	function handleCloseWarning() {
		warningDialogRef.current?.close();
		setIsWarningOpen(false);
		setPendingServings(null);
	}

	function addRecipeToShoppingList(selectedServings: number) {
		const added = addToShoppingList(recipe.idMeal, selectedServings);

		handleCloseWarning();

		if (added) {
			setRecipeServings(recipe.idMeal, selectedServings);
			handleClosePopup();

			if (!sessionStorage.getItem("favoritesShoppingButtonUsed")) {
				sessionStorage.setItem("favoritesShoppingButtonUsed", "true");
				navigate("/my-list");
			}

			return;
		}

		setMessage("Your shopping list already contains 8 recipes.");
		setIsPopupOpen(true);
	}

	function handleConfirm() {
		const selectedServings = Number(servings);

		if (
			!Number.isFinite(selectedServings) ||
			!Number.isInteger(selectedServings) ||
			selectedServings < 2
		) {
			setMessage("Please enter a valid number (minimum 2).");
			return;
		}

		if (hasCheckedShoppingIngredients()) {
			setPendingServings(selectedServings);
			handleClosePopup();
			setIsWarningOpen(true);
			return;
		}

		addRecipeToShoppingList(selectedServings);
	}

	function handleConfirmWarning() {
		if (pendingServings === null) return;

		addRecipeToShoppingList(pendingServings);
	}

	return (
		<>
			<article className="card recipe-card">
				<img
					src={recipe.strMealThumb}
					className="card-img-top"
					alt={recipe.strMeal}
				/>
				<div className="card-body">
					<h5 className="card-title">{recipe.strMeal}</h5>
					<Link
						to={`/recipe/${recipe.idMeal}`}
						state={{ from: location.pathname }}
						className="btn btn-primary"
						onClick={() => {
							if (location.pathname === "/all-recipes") {
								sessionStorage.setItem(
									"allRecipesScrollPosition",
									String(window.scrollY),
								);
							}

							if (location.pathname === "/favorites") {
								sessionStorage.setItem(
									"favoritesScrollPosition",
									String(window.scrollY),
								);
							}
						}}
					>
						Recipe 🔪
					</Link>
					<div className="recipe-card-actions">
						<button
							type="button"
							className="favorite-button"
							aria-label={
								favorite
									? `Retirer ${recipe.strMeal} des favoris`
									: `Ajouter ${recipe.strMeal} aux favoris`
							}
							aria-pressed={favorite}
							onClick={() => toggleFavorite(recipe.idMeal)}
						>
							<i
								className={`bi ${favorite ? "bi-heart-fill" : "bi-heart"}`}
								aria-hidden="true"
							/>
						</button>

						{showShoppingListButton && (
							<button
								type="button"
								className="shopping-list-button"
								aria-label={`Ajouter ${recipe.strMeal} à la liste de courses`}
								onClick={handleOpenPopup}
							>
								<i className="bi bi-card-list" aria-hidden="true" />
							</button>
						)}
					</div>
				</div>
			</article>

			{isPopupOpen && (
				<dialog
					ref={dialogRef}
					className="shopping-popup"
					aria-labelledby={`shopping-popup-title-${recipe.idMeal}`}
					onClose={() => setIsPopupOpen(false)}
				>
					<button
						type="button"
						className="shopping-popup-close"
						aria-label="Close"
						onClick={handleClosePopup}
					>
						<i className="bi bi-x-lg" aria-hidden="true" />
					</button>

					<h2 id={`shopping-popup-title-${recipe.idMeal}`}>Shopping list</h2>

					<p>{recipe.strMeal}</p>

					<label htmlFor={`servings-${recipe.idMeal}`}>Number of people</label>

					<input
						id={`servings-${recipe.idMeal}`}
						type="number"
						min="2"
						step="1"
						value={servings}
						onChange={(event) => setServings(event.target.value)}
					/>

					{message && (
						<p className="shopping-popup-message" role="alert">
							{message}
						</p>
					)}

					<div className="shopping-popup-actions">
						<button type="button" onClick={handleClosePopup}>
							Cancel
						</button>
						<button type="button" onClick={handleConfirm}>
							Confirm
						</button>
					</div>
				</dialog>
			)}

			{isWarningOpen && (
				<dialog
					ref={warningDialogRef}
					className="shopping-popup"
					aria-labelledby={`shopping-warning-title-${recipe.idMeal}`}
					onClose={() => setIsWarningOpen(false)}
				>
					<button
						type="button"
						className="shopping-popup-close"
						aria-label="Close"
						onClick={handleCloseWarning}
					>
						<i className="bi bi-x-lg" aria-hidden="true" />
					</button>

					<h2 id={`shopping-warning-title-${recipe.idMeal}`}>Warning</h2>

					<p>
						You have already started shopping. Adding this recipe will change
						your shopping list and may affect its accuracy. Do you want to
						continue?
					</p>

					<div className="shopping-popup-actions">
						<button type="button" onClick={handleCloseWarning}>
							Cancel
						</button>
						<button type="button" onClick={handleConfirmWarning}>
							Confirm
						</button>
					</div>
				</dialog>
			)}
		</>
	);
}

export default RecipeCard;
