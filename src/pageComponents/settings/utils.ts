import { useLocalStorage } from 'react-use'
import { VocabBankSettingKey, vocabBankSettingsInitial } from './constants'
import { Dispatch, SetStateAction } from 'react'

export const useVocabBankSettings = () => {
  const [value, setValue] = useLocalStorage<typeof vocabBankSettingsInitial>(
    VocabBankSettingKey,
    vocabBankSettingsInitial,
    {
      raw: false,
      deserializer: JSON.parse,
      serializer: JSON.stringify,
    },
  )

  return {
    vocabBankSettings: value as typeof vocabBankSettingsInitial,
    setVocabBankSettings: setValue as Dispatch<
      SetStateAction<typeof vocabBankSettingsInitial>
    >,
  }
}
