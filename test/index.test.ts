import {describe, expect, it} from 'vitest'
import parse, {lex, parse as pureParse} from '../src'
import {stringify} from '../src/stringify'
import cases, {n} from './cases'

describe('test an edge case for parser', () => {
  it('parser should return null if input is empty', () => {
    expect(pureParse([])).toEqual({})
  })
})

describe(`${n} tests with ordering permutations`, () => {
  for (const test of cases) {
    it(`${test.error ? 'Exception: ' : ''}${test.input}`, () => {
      if (test.error) {
        expect(() => parse(test.input)).toThrowError(test.error)
      } else if (test.output) {
        // `pureParse(lex` is same as `parse`
        const parsed = pureParse(lex(test.input))
        expect(parsed).toEqual(test.output)
        expect(parse(stringify(parsed))).toEqual(parsed)
      }
    })
  }
})

it('keeps strings distinct from keywords and chooses a usable quote', () => {
  const data = {title: 'say "hi"', items: ['false', '42', false, undefined]}
  expect(parse(stringify(data))).toEqual(data)
})
