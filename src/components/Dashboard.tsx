import { useState, useEffect } from "react"

import { svgs } from "../svgs"
import { firebase } from "../firebase"

import "./Dashboard.scss"

export function Dashboard() {
	const [json, setJson] = useState<string>("")
	useEffect(() => {
		const unsubscribe = firebase.subscribe("/", (data) => {
			setJson(JSON.stringify(data, null, 4))
		})

		return () => unsubscribe()
	}, [])

	function readFromFirebase() {
		firebase.get("/").then((data: unknown) => {
			setJson(JSON.stringify(data, null, 4))
		})
	}

	function clearJson() {
		setJson("")
	}

	return (
		<div id="Dashboard">
			<h1>
				Welcome to the <span>Dashboard</span>!
			</h1>

			<div id="buttons">
				<button onClick={readFromFirebase}>
					<p>
						Read <span>Firebase</span> State
					</p>
					{svgs["cloud"]}
				</button>

				<button onClick={clearJson} disabled={json === ""}>
					Clear data that has been read
					{svgs["delete"]}
				</button>
			</div>

			<pre>{json}</pre>
		</div>
	)
}
