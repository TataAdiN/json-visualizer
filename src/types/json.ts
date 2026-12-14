export type JsonPrimitive = string | number | boolean | null

export type JsonValue = JsonPrimitive | JsonObject | JsonArray

export interface JsonObject {
  [key: string]: JsonValue
}

export type JsonArray = JsonValue[]

export type JsonPath = Array<string | number>

export type ValidationErrorType = 'empty' | 'bracket-error' | 'syntax-error'

export type ValidationResult =
  | { valid: true; data: JsonValue }
  | { valid: false; message: string; type: ValidationErrorType }

export interface TreeStats {
  totalKeys: number
  maxDepth: number
}

export type ToastType = 'info' | 'success' | 'danger'

export interface ToastState {
  visible: boolean
  title: string
  message: string
  type: ToastType
}

export interface SearchOptions {
  query: string
  searchKeys: boolean
  searchValues: boolean
  caseSensitive: boolean
}

export type ThemeMode = 'dark' | 'light'

export interface HighlightSegment {
  text: string
  isMatch: boolean
}

export interface SearchMatchAncestor {
  parentPath: string
  childPath: string
  indexInParent: number
}

export interface SearchMatch {
  pathKey: string
  target: 'key' | 'value'
  occurrenceIndex: number
  ancestors: SearchMatchAncestor[]
}
