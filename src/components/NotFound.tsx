import { Link } from "react-router"

import { svgs } from "../svgs"

export function NotFound() {
  return (
    <>
      <h1>404 Not Found</h1>
      <Link to="/">
        Go Home
        {svgs["home"]}
      </Link>
    </>
  )
}
