import { Storage } from '@plasmohq/storage'

export const storage = new Storage()

export async function getApiKey(): Promise<string | null> {
  return (await storage.get('leadhive_api_key')) ?? null
}

export async function setApiKey(key: string): Promise<void> {
  await storage.set('leadhive_api_key', key)
}

export async function clearApiKey(): Promise<void> {
  await storage.remove('leadhive_api_key')
}
