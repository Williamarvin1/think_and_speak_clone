import 'antd/dist/reset.css'
import '../styles/globals.scss'
import 'react-toastify/dist/ReactToastify.css'
import 'react-image-crop/src/ReactCrop.scss'
import 'leaflet/dist/leaflet.css'
import '@changey/react-leaflet-markercluster/dist/styles.min.css'

import { NextPage } from 'next'
import type { AppProps } from 'next/app'
import { ReactElement, ReactNode } from 'react'
import { appWithTranslation } from 'next-i18next'
import Head from 'next/head'
import Layout from '~/components/Layout/Layout'
import Initiation from '~/components/Layout/Initiation'
import { ToastContainer } from 'react-toastify'
import NextNProgress from 'nextjs-progressbar'
import colors from '~/styles/theme/color.module.scss'
import SocketProvider from '~/provider/socket-provider'
import '../styles/theme/color.css'
import { Provider } from 'react-redux'
import store, { AppState } from '~/redux/store'
import CustomThemeProvider from '~/theme'
import GA from '~/components/GA'
import Rollbar from '~/components/Rollbar'
import { APP_TITLE } from '~/constant/app'

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout
}

function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page) => page)
  return (
    <Provider store={store}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{APP_TITLE}</title>
      </Head>
      <NextNProgress
        color={colors.progressBarColor}
        showOnShallow={false}
        options={{ showSpinner: false }}
      />
      {/* <SocketProvider socketUrl={`wss://socketsbay.com/wss/v2/1/demo/`}> */}
      {/* <CustomThemeProvider> */}
      <Rollbar>
        <Initiation>
          {getLayout(<Component {...pageProps} />)}
          <ToastContainer />
        </Initiation>
      </Rollbar>
      {/* </CustomThemeProvider> */}
      {/* </SocketProvider> */}
      {'local' !== process.env.NEXT_PUBLIC_ENV && <GA />}
    </Provider>
  )
}

export default appWithTranslation(App)
