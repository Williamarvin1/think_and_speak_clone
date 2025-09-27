/* eslint-disable @next/next/no-title-in-document-head */
/** fallback name for document head */
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#000000" />
        <meta name="description" content="Think & Speak" />
        {/* <link rel="apple-touch-icon" href="/logo192.png" /> */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Lato:wght@400;700&display=swap"
          integrity="sha384-xxV6sO29h+rR7hhvYGfk7xT9XYJ5ZmRXW4yRlsfQokAAfaVYqEy21jZw0OB1ybXs"
          crossOrigin="anonymous"
        ></link>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
