import { uniqueId } from '@/lib/utils.js'

describe('utils', () => {
  describe('uniqueId', () => {
    it('returns a different string each time', () => {
      const first = uniqueId()
      const second = uniqueId()
      expect(typeof first).toBe('string')
      expect(first).not.toEqual(second)
    })
  })
})
