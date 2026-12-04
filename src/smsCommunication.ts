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

const webStub: SmsCommunicationPlugin = {
  async checkPermissions() {
    return { display: 'prompt' }
  },
  async requestPermissions() {
    return { display: 'denied' }
  },
  async schedule() {
    throw new Error('SmsCommunication available only in the iOS app')
  },
}

export const SmsCommunication = registerPlugin<SmsCommunicationPlugin>(
  'SmsCommunication',
  { web: () => webStub },
)
