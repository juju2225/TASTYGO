import { Link } from "react-router";
import logo from "../../assets/logo/logo-tastygo.svg";
import "./NavBar.css";
import type { NavBarProps } from "../../types/types";
import { useRecipes } from "../../contexts/RecipesContext";

function NavBar({ recipeUser }: NavBarProps) {
	const { favorites, shoppingList } = useRecipes();

	return (
		<nav>
			<div className="logo-tastygo">
				<Link to={"/home"}>
					<img
						src={logo}
						alt="logo"
						onMouseEnter={(event) => {
							event.currentTarget.classList.remove("logo-spin");
							void event.currentTarget.offsetWidth;
							event.currentTarget.classList.add("logo-spin");
						}}
					/>
				</Link>
				<h2>TASTYGO</h2>
			</div>

			<input
				type="text"
				placeholder="Search"
				onChange={(event) => {
					recipeUser(event.target.value);
				}}
			/>

			<div className="ul-links">
				<ul>
					<li>
						<Link
							to={"/favorites"}
							className="btn btn-primary position-relative"
						>
							Favorites
							{favorites.length > 0 && (
								<span
									className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
									style={{
										backgroundColor: "#523249",
										color: "#ffeedd",
									}}
								>
									{favorites.length}
								</span>
							)}
						</Link>
					</li>

					<li>
						<Link to={"/discover"} className="btn btn-primary">
							Discover
						</Link>
					</li>

					<li>
						<Link to={"/my-list"} className="btn btn-primary position-relative">
							My List
							{shoppingList.length > 0 && (
								<span
									className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
									style={{
										backgroundColor: "#523249",
										color: "#ffeedd",
									}}
								>
									{shoppingList.length}
								</span>
							)}
						</Link>
					</li>
				</ul>
			</div>
		</nav>
	);
}

export default NavBar;
