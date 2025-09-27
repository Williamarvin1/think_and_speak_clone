import React, { useEffect } from 'react'
import { useRouter } from 'next/router'

const EditUserPage = () => {
  const router = useRouter()

  useEffect(() => {
    if (router.isReady) {
      router.replace(`/cms/users/${router.query.id}/edit/info`)
    }
  }, [router])

  return null
}

export default EditUserPage
