export const Modules = {
  DailySpeaking: { key: 'daily', label: 'Daily Speaking' },
  ScriptList: { key: 'personalize', label: 'Scripts' },
}

export const moduleSwitchOptions = Object.entries(Modules).map(
  ([key, value]) => ({
    key: key,
    value: value.key,
    label: value.label,
  }),
)
