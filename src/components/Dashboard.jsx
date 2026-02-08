import React from "react"

import { svgs } from "/src/svgs.jsx"
import { firebase } from "/src/firebase"

import "./Dashboard.scss"

export function Dashboard() {
	const [json, setJson] = React.useState("")

	return <div id="Dashboard">
		<h1>Welcome to the <span>Dashboard</span>!</h1>
		<div id="buttons">
			<button onClick={readFromFirebase}>
				<p>Read <span>Firebase</span> State</p>
				{svgs["cloud"]}
			</button>
			<button onClick={clearJson} disabled={json == ""}>
				Clear data that has been read
				{svgs["delete"]}
			</button>
		</div>
		<pre>
			{json}
		</pre>
	</div>

	function readFromFirebase() {
		firebase.get("/").then((data) => {
			setJson(JSON.stringify(data, null, 4))
		})
	}

	function clearJson() {
		setJson("")
	}
}