let idCounter = 0

/**
 * Generates a unique id string using an incrementing counter.
 * @returns {string} e.g. '1', '2'
 */
const uniqueId = () => String(++idCounter)

export { uniqueId }
