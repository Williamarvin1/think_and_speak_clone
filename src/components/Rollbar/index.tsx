import Provider from './Provider'
import ErrorBoundary from './ErrorBoundary'

export default function Rollbar({ children }: { children: React.ReactNode }) {
  return (
    <Provider>
      <ErrorBoundary>{children}</ErrorBoundary>
    </Provider>
  )
}
