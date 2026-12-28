import {FenceparserError} from './error'
import type {OBJECT, VALUE} from './parse'

const identifier = /^(?:[a-zA-Z_$-][\w$-]*|\d+(?:[-.]\d+)?)$/

function quote(text: string): string {
  // The lexer has no escape sequences. Pick an unused delimiter.
  const delimiter = text.includes('"') ? "'" : '"'
  if (text.includes(delimiter) || /[\r\n]/.test(text)) {
    throw new FenceparserError('Cannot quote this string in a code fence')
  }
  return delimiter + text + delimiter
}

function value(input: VALUE): string {
  if (typeof input === 'string') return quote(input)
  if (Array.isArray(input)) return `[${input.map(value).join(', ')}]`
  if (input && typeof input === 'object') {
    const pairs = Object.entries(input).map(([key, item]) => {
      const name = identifier.test(key) ? key : quote(key)
      return item === true ? name : `${name}: ${value(item)}`
    })
    return `{${pairs.join(', ')}}`
  }
  if (
    typeof input === 'number' &&
    !/^(?:NaN|\d+(?:\.\d+)?)$/.test(String(input))
  ) {
    throw new FenceparserError(`Unsupported number: ${input}`)
  }
  return String(input)
}

export function stringify(metadata: OBJECT): string {
  return Object.entries(metadata)
    .map(([key, item]) => {
      if (!identifier.test(key)) {
        throw new FenceparserError(`Invalid attribute name: ${key}`)
      }
      if (
        key === 'highlight' &&
        item &&
        typeof item === 'object' &&
        !Array.isArray(item)
      ) {
        return value(item)
      }
      return item === true ? key : `${key}=${value(item)}`
    })
    .join(' ')
}
