import config from "./config"

import { initializeApp } from "firebase/app"
import { getDatabase, ref, set, get, onValue, limitToLast, orderByKey, query } from "firebase/database"

const instancedApp = initializeApp(config)
const instancedDB = getDatabase(instancedApp)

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
