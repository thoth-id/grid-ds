// A script, not a module: `declare module` here describes the imports instead of augmenting a module.
declare module '*?raw' {
  const source: string

  export default source
}
