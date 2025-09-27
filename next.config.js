// @ts-check
const { i18n } = require('./next-i18next.config.js');
const { version } = require('./package.json');
const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

/** @type {import('next').NextConfig} */
module.exports = (phase) => {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  const nextConfig = {
    reactStrictMode: false,
    // experimental: {
    //   modularizeImports: {
    //     '@mui/material': {
    //       transform: '@mui/material/{{member}}',
    //     },
    //   },
    // },
    staticPageGenerationTimeout: 600,
    webpack: (config) => {
      config.module.rules.push({
        test: /\.md$/,
        use: 'raw-loader',
      });
      return config;
    },
    compiler: {
      // Enables the styled-components SWC transform
      styledComponents: true,
      removeConsole: isDev ? false : {
        exclude: ['error'],
      },
    },
    publicRuntimeConfig: {
      version,
    },
    i18n,
    output: 'standalone',
    // assetPrefix: isDev ? undefined : process.env.NEXT_PUBLIC_SITE_URL + '/speak-exercise',
    assetPrefix: undefined,
    transpilePackages: [
      'rc-util',
      '@ant-design',
      'kitchen-flow-editor',
      '@ant-design/pro-editor',
      'zustand', 'leva', 'antd',
      'rc-pagination',
      'rc-picker',
      'rc-tree',
      'rc-table',
      'rc-select'
    ],
    // images: {
    //   remotePatterns: [
    //     {
    //       protocol: 'https',
    //       hostname: 'dsdev.asiaalliedgroup.com',
    //       port: '',
    //       pathname: '/speak-exercise/**',
    //     },
    //     {
    //       protocol: 'https',
    //       hostname: 'dsuat.asiaalliedgroup.com',
    //       port: '',
    //       pathname: '/speak-exercise/**',
    //     },
    //     {
    //       protocol: 'https',
    //       hostname: 'dsprod.asiaalliedgroup.com',
    //       port: '',
    //       pathname: '/speak-exercise/**',
    //     },
    //   ],
    // },
  };

  return nextConfig;
}
