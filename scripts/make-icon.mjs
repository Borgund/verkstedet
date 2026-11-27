// Draws the plugin directory listing icon: a red nisse hat with a white cuff
// and pompom on a green field, in klassisk-jul.json's own colours. No image
// libraries - a flat RGBA buffer, deflated into a minimal PNG by hand.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SIZE = 512
const GREEN = [0x1f, 0x8a, 0x4c]
const RED = [0xc8, 0x10, 0x2e]
const WHITE = [0xf4, 0xf4, 0xef]
const OUT = fileURLToPath(new URL('../plugins/nisse/.claude-plugin/icon.png', import.meta.url))

function makePixels() {
  const px = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < SIZE * SIZE; i++) {
    px[i * 4] = GREEN[0]
    px[i * 4 + 1] = GREEN[1]
    px[i * 4 + 2] = GREEN[2]
    px[i * 4 + 3] = 255
  }

  const set = (x, y, color) => {
    if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return
    const i = (y * SIZE + x) * 4
    px[i] = color[0]
    px[i + 1] = color[1]
    px[i + 2] = color[2]
    px[i + 3] = 255
  }

  // The hat: a triangle leaning right, like a flopped nisse cap
  const apex = { x: 362, y: 66 }
  const baseLeft = { x: 96, y: 362 }
  const baseRight = { x: 416, y: 362 }
  const sign = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y)
  const inTriangle = (p) => {
    const d1 = sign(p, apex, baseLeft)
    const d2 = sign(p, baseLeft, baseRight)
    const d3 = sign(p, baseRight, apex)
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0
    return !(hasNeg && hasPos)
  }
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (inTriangle({ x, y })) set(x, y, RED)
    }
  }

  // The cuff: a capsule (rectangle plus two end caps) across the hat's base
  const cuff = { top: 356, bottom: 412, left: 96, right: 416, radius: 28 }
  for (let y = cuff.top; y <= cuff.bottom; y++) {
    for (let x = cuff.left; x <= cuff.right; x++) {
      const inRect = x >= cuff.left + cuff.radius && x <= cuff.right - cuff.radius
      const nearLeftCap = Math.hypot(x - (cuff.left + cuff.radius), y - (cuff.top + cuff.radius)) <= cuff.radius
      const nearRightCap = Math.hypot(x - (cuff.right - cuff.radius), y - (cuff.top + cuff.radius)) <= cuff.radius
      if (inRect || nearLeftCap || nearRightCap) set(x, y, WHITE)
    }
  }

  // The pompom at the tip
  const pompom = { x: 366, y: 60, radius: 30 }
  for (let y = pompom.y - pompom.radius; y <= pompom.y + pompom.radius; y++) {
    for (let x = pompom.x - pompom.radius; x <= pompom.x + pompom.radius; x++) {
      if (Math.hypot(x - pompom.x, y - pompom.y) <= pompom.radius) set(x, y, WHITE)
    }
  }

  return px
}

// Standard CRC-32 (IEEE 802.3), the same one PNG chunks and zlib/gzip use
function crc32(buf) {
  let c
  const table = crc32.table ?? (crc32.table = (() => {
    const t = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c >>> 0
    }
    return t
  })())
  c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function encodePng(pixels, size) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // colour type: RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = size * 4
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0 // filter: none
    Buffer.from(pixels.buffer, y * stride, stride).copy(raw, y * (stride + 1) + 1)
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const png = encodePng(makePixels(), SIZE)
writeFileSync(OUT, png)
console.log(`wrote ${OUT} (${png.length} bytes)`)
