export const isEnableHighlight = !(process.env.NEXT_PUBLIC_ENV === 'prod')

export const scriptPracticeReviewTabs = {
  Details: { label: 'Details', value: 'Details' },
  Words: { label: 'Mispronounced Words', value: 'Mispronounced Words' },
}

export const scriptPracticeReviewTabsOptions = Object.entries(
  scriptPracticeReviewTabs,
).map(([key, value]) => ({ ...value, key }))
