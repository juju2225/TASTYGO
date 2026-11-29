import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useRecipes } from "../../contexts/RecipesContext";
import { getShoppingIngredients } from "../../utils/shoppingListUtils";
import "./ShoppingPopup.css";
import "./List.css";

function List() {
	const navigate = useNavigate();

	const {
		recipes,
		shoppingList,
		removeFromShoppingList,
		toggleShoppingIngredientGroup,
		isShoppingIngredientGroupChecked,
		hasCheckedShoppingIngredients,
	} = useRecipes();

	const [isRemovePopupOpen, setIsRemovePopupOpen] = useState(false);
	const [pendingRemovalId, setPendingRemovalId] = useState<string | null>(null);

	const removeDialogRef = useRef<HTMLDialogElement>(null);

	const shoppingIngredients = getShoppingIngredients(shoppingList, recipes);

	const selectedRecipes = shoppingList.flatMap((shoppingRecipe) => {
		const recipe = recipes.find(
			(item) => item.idMeal === shoppingRecipe.idMeal,
		);

		return recipe ? [{ recipe, servings: shoppingRecipe.servings }] : [];
	});

	useEffect(() => {
		if (isRemovePopupOpen) {
			removeDialogRef.current?.showModal();
		}
	}, [isRemovePopupOpen]);

	function formatIngredient(
		quantity: number | null,
		unit: string | null,
		name: string,
	): string {
		if (quantity === null) {
			return name;
		}

		const formattedQuantity = Number.isInteger(quantity)
			? String(quantity)
			: String(Number(quantity.toFixed(2)));

		return `${formattedQuantity}${unit ? ` ${unit}` : ""} ${name}`;
	}

	function removeRecipe(idMeal: string) {
		const isLastRecipe = shoppingList.length === 1;

		removeFromShoppingList(idMeal);

		if (isLastRecipe) {
			navigate("/favorites", {
				state: { scrollTo: "top" },
			});
		}
	}

	function handleRemoveRequest(idMeal: string) {
		if (hasCheckedShoppingIngredients()) {
			setPendingRemovalId(idMeal);
			setIsRemovePopupOpen(true);
			return;
		}

		removeRecipe(idMeal);
	}

	function handleCloseRemovePopup() {
		removeDialogRef.current?.close();
		setIsRemovePopupOpen(false);
		setPendingRemovalId(null);
	}

	function handleConfirmRemoval() {
		if (!pendingRemovalId) return;

		const idMeal = pendingRemovalId;

		handleCloseRemovePopup();
		removeRecipe(idMeal);
	}

	function handleToggleIngredient(
		ingredientSources: Parameters<typeof toggleShoppingIngredientGroup>[0],
	) {
		const allIngredientsCompleted =
			toggleShoppingIngredientGroup(ingredientSources);

		if (allIngredientsCompleted) {
			navigate("/favorites#ready-to-cook");
		}
	}

	const pendingRecipe = recipes.find(
		(recipe) => recipe.idMeal === pendingRemovalId,
	);

	return (
		<main className="shopping-list-page">
			<h1 className="shopping-list-title">My shopping list</h1>

			<section className="shopping-list-section">
				<h2 className="shopping-list-section-title">My recipes</h2>

				{selectedRecipes.length === 0 ? (
					<p className="shopping-list-empty">
						No recipes in your shopping list yet.
					</p>
				) : (
					<div className="shopping-list-recipe-grid">
						{selectedRecipes.map(({ recipe, servings }) => (
							<article
								className="shopping-list-recipe-card"
								key={recipe.idMeal}
							>
								<img
									src={recipe.strMealThumb}
									className="shopping-list-recipe-image"
									alt={`Photograph of ${recipe.strMeal}`}
									draggable={false}
								/>

								<div className="shopping-list-recipe-content">
									<h2>{recipe.strMeal}</h2>

									<p>{servings} servings</p>

									<button
										type="button"
										className="shopping-list-remove-button"
										onClick={() => handleRemoveRequest(recipe.idMeal)}
										aria-label={`Remove ${recipe.strMeal} from shopping list`}
										title="Remove recipe"
									>
										<i className="bi bi-x-lg" aria-hidden="true" />
									</button>
								</div>
							</article>
						))}
					</div>
				)}
			</section>

			<section className="shopping-list-section">
				<h2 className="shopping-list-section-title">My ingredients</h2>

				{shoppingIngredients.length === 0 ? (
					<p className="shopping-list-empty">
						Your ingredients will appear here.
					</p>
				) : (
					<div className="shopping-list-ingredient-grid">
						{shoppingIngredients.map((ingredient) => {
							const isChecked = isShoppingIngredientGroupChecked(
								ingredient.sources,
							);

							return (
								<label
									className={`shopping-list-ingredient ${
										isChecked ? "is-checked" : ""
									}`}
									key={ingredient.sources
										.map(
											(source) => `${source.idMeal}-${source.ingredientIndex}`,
										)
										.join("-")}
								>
									<span>
										{formatIngredient(
											ingredient.quantity,
											ingredient.unit,
											ingredient.name,
										)}
									</span>

									<input
										type="checkbox"
										checked={isChecked}
										onChange={() => handleToggleIngredient(ingredient.sources)}
									/>
								</label>
							);
						})}
					</div>
				)}
			</section>

			<button
				className="shopping-list-back-button"
				type="button"
				onClick={() => navigate("/favorites")}
			>
				My favorites
			</button>

			{isRemovePopupOpen && (
				<dialog
					ref={removeDialogRef}
					className="shopping-popup"
					aria-labelledby="remove-shopping-recipe-title"
					onClose={() => {
						setIsRemovePopupOpen(false);
						setPendingRemovalId(null);
					}}
				>
					<button
						type="button"
						className="shopping-popup-close"
						aria-label="Close"
						onClick={handleCloseRemovePopup}
					>
						<i className="bi bi-x-lg" aria-hidden="true" />
					</button>

					<h2 id="remove-shopping-recipe-title">Warning</h2>

					<p>{pendingRecipe?.strMeal}</p>

					<p>
						You have already started shopping. Removing this recipe will change
						your shopping list and may affect its accuracy. Do you want to
						continue?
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

export default List;
