import * as ReactRouter from "react-router"

import { svgs } from "/src/svgs.jsx"

export function NotFound() {
	return <>
		<h1>404 Not Found</h1>
		<ReactRouter.Link to="/">
			Go Home
			{svgs["home"]}
		</ReactRouter.Link>
	</>
}