import { Provider } from '@rollbar/react'
import { useEffect } from 'react'
import Rollbar from 'rollbar'

const env = process.env.NEXT_PUBLIC_ENV
const isProd = 'prod' === env

const rollbarConfig: Rollbar.Configuration = {
  accessToken: process.env.NEXT_PUBLIC_ROLLBAR_TOKEN,
  environment: process.env.NEXT_PUBLIC_ENV,
  addErrorContext: true,
  enabled: isProd,
  reportLevel: 'error',
  captureUncaught: true,
  captureUnhandledRejections: true,
  captureIp: true,
  captureEmail: true,
  captureUsername: true,
  captureDeviceInfo: true,
}

export default function RollbarProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    console.log(`rollbar init`, rollbarConfig)
  }, [])

  return <Provider config={rollbarConfig}>{children}</Provider>
}
