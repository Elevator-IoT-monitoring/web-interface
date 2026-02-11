import { createRoot } from "react-dom/client"
import { createBrowserRouter, Outlet, RouterProvider } from "react-router"

import { routes } from "./routes"

import "./index.scss"

const router = createBrowserRouter([
  {
    element: (
      <main>
        <Outlet />
      </main>
    ),
    children: routes
  }
])

const rootEl = document.getElementById("root")
if (!rootEl) throw new Error('Root element "#root" not found')

createRoot(rootEl).render(<RouterProvider router={router} />)
