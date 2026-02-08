import config from "./config.js"

import * as app      from "firebase/app"
import * as database from "firebase/database"

const instancedApp = app.initializeApp(config)
const instancedDB  = database.getDatabase(instancedApp)

function log(message) {
	console.log(`[Firebase] ${message}`)
}

class Firebase {
	async set(route, value) {
		const ref = database.ref(instancedDB, route)
		return database.set(ref, value)
			.then(() => {
				log(`[SET] '${route}'`)
			})
	}

	async get(route) {
		const ref = database.ref(instancedDB, route)
		return database.get(ref)
			.then((snapshot) => {
				const value = snapshot.val()
				log(`[GET] '${route}'`)
				return value
			})
	}
}

export const firebase = new Firebase()