import React, { useContext, useEffect } from 'react'
import { theme as antdTheme, ConfigProvider } from 'antd'
import type { ThemeConfig } from 'antd'
import type { StyledThemeProvider, ThemeProviderProps } from 'antd-style'
import { ThemeProvider } from 'antd-style'

interface NewToken {
  colors?: {
    primary?: string[]
    secondary?: string[]
    tertiary?: string[]
    black?: string[]
    gray?: string[]
    white?: string[]
  }
  typography?: {}
}

declare module 'antd-style' {
  export interface CustomToken extends NewToken {}
}

const CustomThemeProvider: React.FC<ThemeProviderProps<any>> = ({
  children,
  theme,
  ...rest
}) => {
  const { getPrefixCls, iconPrefixCls } = useContext(
    ConfigProvider.ConfigContext,
  )
  const rootPrefixCls = getPrefixCls()
  const { token } = antdTheme.useToken()

  useEffect(() => {
    ConfigProvider.config({
      theme: theme as ThemeConfig,
    })
  }, [theme])

  return (
    <ThemeProvider<NewToken>
      {...rest}
      theme={{
        token: {
          colorPrimary: '#3695E5',
        },
      }}
      customToken={{
        colors: {
          primary: ['#3695E5', '#CADEFE', '#004F8C'],
          secondary: ['#FD7A24', '#FFEFE4', '#C44C00'],
          tertiary: ['#369564', '#E7F8E7', '#008906'],
          black: ['#222222'],
          gray: ['#D7D7D7'],
          white: ['FFFFFF'],
        },
      }}
    >
      {children}
    </ThemeProvider>
  )
}
export default CustomThemeProvider
