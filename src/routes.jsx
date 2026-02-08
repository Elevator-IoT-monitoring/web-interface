import { Dashboard } from "/src/components/Dashboard.jsx"
import { NotFound } from "/src/components/NotFound.jsx"

export const routes = []

function addRoute(path, element) {
	return routes.push({
		path: path,
		element: element
	})
}

addRoute("*", <NotFound/>)
addRoute("/", <Dashboard/>)