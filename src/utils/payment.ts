import { Stripe, loadStripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null>

export function getStripe(): Promise<Stripe | null> {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY

  if (!key) {
    throw new Error('Stripe public key is not set')
  }

  if (!stripePromise) {
    stripePromise = loadStripe(key)
  }

  return stripePromise
}
