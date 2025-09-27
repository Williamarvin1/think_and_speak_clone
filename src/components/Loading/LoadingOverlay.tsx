import Spin from 'antd/lib/spin'
import { FC, ReactNode } from 'react'
import styles from './LoadingOverlay.module.scss'

interface LoadingOverlayProps {
  isLoading: boolean
  content?: ReactNode
}

const LoadingOverlay: FC<LoadingOverlayProps> = ({ isLoading, content }) => {
  return isLoading ? (
    <div className={styles.loadingOverlay}>
      <Spin />
      {content}
    </div>
  ) : null
}

export default LoadingOverlay
