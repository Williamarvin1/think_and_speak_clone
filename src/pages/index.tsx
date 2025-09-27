import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { NextPageWithLayout } from './_app'
import { GetStaticProps, GetStaticPropsContext } from 'next'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import I18nConfig from '~/../next-i18next.config'

export const HomeIndex: NextPageWithLayout = () => {
  const router = useRouter()

  useEffect(() => {
    // router.replace('/lesson', '/lesson', {
    //   locale: router.locale,
    // })
    const { secret } = router.query
    if (secret) {
      router.replace({
        pathname: '/validate-login',
        query: router.query,
      })
    } else {
      router.replace('/login')
    }
  }, [router])

  return null
}

export const getStaticProps: GetStaticProps = async (
  context: GetStaticPropsContext,
) => {
  // data fetching
  return {
    // will be passed to the page component as props
    props: {
      ...(await serverSideTranslations(
        context.locale ?? I18nConfig.i18n.defaultLocale,
        ['common'],
      )),
    },
  }
}

HomeIndex.getLayout = (children) => {
  return children
}

export default HomeIndex
