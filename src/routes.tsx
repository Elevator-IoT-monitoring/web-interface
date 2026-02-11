import type { RouteObject } from "react-router"

import { Dashboard } from "./components/Dashboard"
import { NotFound } from "./components/NotFound"

export const routes: RouteObject[] = []

function addRoute(path: string, element: React.ReactElement) {
  routes.push({
    path,
    element
  })
}

addRoute("*", <NotFound />)
addRoute("/", <Dashboard />)
