import { registerPlugin } from '@capacitor/core'

export type SmsCommunicationPlugin = {
  checkPermissions(): Promise<{ display: string }>
  requestPermissions(): Promise<{ display: string }>
  schedule(options: {
    title: string
    body: string
    delaySeconds: number
    id?: string
  }): Promise<{ id: string; communication: boolean }>
}

export const SmsCommunication = registerPlugin<SmsCommunicationPlugin>(
  'SmsCommunication',
)
