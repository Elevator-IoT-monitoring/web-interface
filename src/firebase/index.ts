import config from "./config"

import { initializeApp } from "firebase/app"
import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  limitToLast,
  orderByKey,
  query,
  connectDatabaseEmulator,
} from "firebase/database"

const instancedApp = initializeApp(config)

// Debug logs (optional)
// console.log("[Firebase] projectId =", instancedApp.options.projectId)
// console.log("[Firebase] databaseURL =", instancedApp.options.databaseURL)

const instancedDB = getDatabase(instancedApp)

// Emulator wiring + probe (optional)
/*  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
   connectDatabaseEmulator(instancedDB, "127.0.0.1", 9000)
   console.log("[Firebase] Using RTDB emulator at 127.0.0.1:9000")
 } */
//   // PROBE 
//   get(ref(instancedDB, "sensorData/testLocal1/anomalies"))
//     .then((snap) => {
//       console.log("[Firebase] PROBE sensorData/testLocal1/anomalies exists?", snap.exists())
//       console.log("[Firebase] PROBE value =", snap.val())
//     })
//     .catch((e) => console.error("[Firebase] PROBE error", e))
// }

function log(message: string) {
  console.log(`[Firebase] ${message}`)
}

class Firebase {
  async set(route: string, value: unknown): Promise<void> {
    const r = ref(instancedDB, route)
    await set(r, value)
    log(`[SET] '${route}'`)
  }

  async get<T = unknown>(route: string): Promise<T> {
    const r = ref(instancedDB, route)
    const snapshot = await get(r)
    const value = snapshot.val() as T
    log(`[GET] '${route}'`)
    return value
  }

  subscribe<T = unknown>(route: string, callback: (value: T) => void) {
    const r = ref(instancedDB, route)
    return onValue(r, (snapshot) => {
      callback(snapshot.val() as T)
    })
  }

  subscribeLatestChild<T = unknown>(
    parentRoute: string,
    callback: (latestKey: string, value: T) => void
  ) {
    const q = query(ref(instancedDB, parentRoute), orderByKey(), limitToLast(1))

    return onValue(q, (snapshot) => {
      if (!snapshot.exists()) return
      const obj = snapshot.val() as Record<string, T>
      const latestKey = Object.keys(obj)[0]
      callback(latestKey, obj[latestKey])
    })
  }
}

export const firebase = new Firebase()