import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

export interface PreviewControlVisibleProps {
  children: React.ReactNode
  forceShow?: boolean
}

export default function PreviewControlVisible(
  props: PreviewControlVisibleProps,
) {
  const { children, forceShow } = props

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  if ('boolean' === typeof forceShow && forceShow) {
    return children
  }

  if (isPreviewing) {
    return
  }

  return children
}
