export function setTestLanguage(language: string) {
  const state = (globalThis as { __i18nState?: { language: string } }).__i18nState
  if (state) state.language = language
}
