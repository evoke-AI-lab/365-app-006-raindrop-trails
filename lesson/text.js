import { t } from '../lib/i18n.ts'

// The native geography exercise follows the language of the lesson.
// The classroom desk uses its own selected locale when calling t().
export const labText = (key, fields) => t('zh-HK', key, fields)
