import { useLayoutEffect } from "react";
import { useLocation } from "react-router";

function ScrollToTopOnMount() {
	const { pathname } = useLocation();

	useLayoutEffect(() => {
		if (pathname === "/all-recipes") {
			const savedPosition = sessionStorage.getItem("allRecipesScrollPosition");

			if (savedPosition !== null) {
				window.scrollTo({
					top: Number(savedPosition),
					left: 0,
					behavior: "instant",
				});

				sessionStorage.removeItem("allRecipesScrollPosition");
				return;
			}
		}

		window.scrollTo({
			top: 0,
			left: 0,
			behavior: "instant",
		});
	}, [pathname]);

	return null;
}

function ScrollToTop() {
	const { pathname } = useLocation();

	return <ScrollToTopOnMount key={pathname} />;
}

export default ScrollToTop;
