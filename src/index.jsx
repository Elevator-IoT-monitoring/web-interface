import { createRoot } from "react-dom/client"
import * as ReactRouter from "react-router"

import { routes } from "/src/routes.jsx"

import "./index.scss"

const router = ReactRouter.createBrowserRouter([{
	element: <>
		<main>
			<ReactRouter.Outlet/>
		</main>
	</>,
	children: routes
}])

createRoot(document.getElementById("root")).render(
	<ReactRouter.RouterProvider router={router}/>
)