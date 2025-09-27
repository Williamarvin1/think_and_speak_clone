import React, { useEffect, useState } from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import { useRouter } from 'next/router'
import IndexPage from '~/pageComponents/scripts/pages/Index'
import { Modules } from '~/pageComponents/scripts/constant'
import { RoutePatterns } from '~/constant/app'

const pageTitle = 'Script'

const Page: NextPageWithLayout = () => {
  const router = useRouter()

  const [activeModule, setActiveModule] = useState<string | null>(null)

  const handleModuleChange = (value: string) => {
    if (Modules.DailySpeaking.key === value) {
      setActiveModule(Modules.DailySpeaking.key)
    } else if (Modules.ScriptList.key === value) {
      setActiveModule(Modules.ScriptList.key)
    }
  }

  useEffect(() => {
    if (!router.isReady) {
      return
    }
    if (Modules.DailySpeaking.key === router.query.type) {
      setActiveModule(Modules.DailySpeaking.key)
    } else if (Modules.ScriptList.key === router.query.type) {
      setActiveModule(Modules.ScriptList.key)
    } else {
      setActiveModule(Modules.ScriptList.key)
    }
  }, [router.query.type, router.isReady])

  useEffect(() => {
    if (Modules.DailySpeaking.key === activeModule) {
      router.replace(
        {
          pathname: RoutePatterns.DailyScript,
        },
        undefined,
        {
          shallow: true,
        },
      )
    } else if (Modules.ScriptList.key === activeModule) {
      router.replace(
        {
          pathname: RoutePatterns.PersonalizedScriptsList,
        },
        undefined,
        {
          shallow: true,
        },
      )
    }
  }, [activeModule])

  return (
    <IndexPage
      nextModule={activeModule as string}
      onModuleChange={handleModuleChange}
    />
  )
}

Page.getLayout = (page) => {
  return (
    <>
      <Head>
        <title>{[APP_TITLE, pageTitle].join(' - ')}</title>
      </Head>
      <StudentLayout>{page}</StudentLayout>
    </>
  )
}

export default Page
