declare module '@internal/test-utils-fixture' {
  export const fixtureValue: string
}

declare module '@temp/test-utils-fixture/index.js' {
  const fixtureDefault: string

  export default fixtureDefault
  export const fixtureNamed: () => string
}

declare module '@internal/test-utils-dom-fixture' {
  export const fixtureValue: string
}

declare module '@temp/test-utils-dom/index.js' {
  const fixtureDefault: string

  export default fixtureDefault
  export const fixtureNamed: () => string
}

declare module 'my-plugin/service' {
  const serviceName: string

  export default serviceName
}

declare module 'virtual:my-data' {
  const virtualDefault: string

  export default virtualDefault
  export const virtualValue: () => string
}
