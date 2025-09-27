import React, { FC, useEffect, useState } from 'react'
import { resetServerContext } from 'react-beautiful-dnd'
import { PrimaryApi } from '~/api/api'
import { adminPlatformApi } from '~/api/api-admin-platform'
import { aiTutorApi } from '~/api/api-ai-tutor'
import { SpeakExerciseApi } from '~/api/api-speak-exercise'
import { studentPlatformApi } from '~/api/api-student-platform'
import { defaultApiErrorHandler } from '~/api/defaultApiErrorHandler'
import { speakExerciseUnauthorizationHandler } from '~/api/speakExerciseUnauthorizedHandler'

interface InitiationProps {
  children: React.ReactNode
}

const Initiation: FC<InitiationProps> = ({ children }) => {
  const [isInit, setIsInit] = useState(false)
  useEffect(() => {
    PrimaryApi.setConfig({
      baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
    })
    PrimaryApi.setDefaultApiErrorHandler(defaultApiErrorHandler)
    resetServerContext() // use because of material-table & it is required for Server Side Rendering
    setIsInit(true)

    SpeakExerciseApi.setConfig({
      baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
    })
    // SpeakExerciseApi.setDefaultApiErrorHandler(defaultApiErrorHandler)
    SpeakExerciseApi.setUnauthorizedHandler(speakExerciseUnauthorizationHandler)
    studentPlatformApi.setConfig({
      baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
    })
    adminPlatformApi.setConfig({
      baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
    })
    aiTutorApi.setConfig({
      baseUrl: process.env.NEXT_PUBLIC_API_AI_TUTOR_BASE_URL,
      timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
    })
  }, [])
  return <>{isInit ? children : null}</>
}

export default Initiation
