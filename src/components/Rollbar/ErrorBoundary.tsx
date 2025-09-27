import { ErrorBoundary } from '@rollbar/react'

export default function RollbarErrorBoundary({
  children,
}: {
  children: React.ReactNode
}) {
  return <ErrorBoundary>{children}</ErrorBoundary>
}
