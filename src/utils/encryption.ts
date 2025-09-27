// 生成 RSA-OAEP(SHA-256) 密钥对（私钥不可导出）
export async function genKeyPair() {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    false, // 不允许导出私钥
    ['encrypt', 'decrypt'],
  )
  // 导出公钥（SPKI）
  const spki = await crypto.subtle.exportKey('spki', keyPair.publicKey)
  // 转PEM
  const b64 = btoa(String.fromCharCode(...new Uint8Array(spki)))
  const pem = `-----BEGIN PUBLIC KEY-----\n${b64?.match(/.{1,64}/g)?.join('\n')}\n-----END PUBLIC KEY-----`
  // TODO: 把 keyPair.privateKey 安全存进 IndexedDB（如 idb-keyval），并生成一个 keyId
  return {
    publicKeyPem: pem,
    privateKey: keyPair.privateKey,
    keyId: crypto.randomUUID(),
  }
}

// Base64 → Uint8Array
// export function b64ToBytes(b64: string) {
//   const raw = atob(b64.replace(/-/g, '+').replace(/_/g, '/'))
//   const out = new Uint8Array(raw.length)
//   for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
//   return out
// }
export function b64ToBytes(b64url: string) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/')
  const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : ''
  const raw = atob(b64 + pad)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

export async function decryptFromServer(privateKey: CryptoKey, resp: any) {
  const encKey = b64ToBytes(resp.encKey)
  const iv = b64ToBytes(resp.iv)
  const ciphertext = b64ToBytes(resp.ciphertext)

  // 1) 用 RSA-OAEP 解开 AES 原始密钥
  const rawAes = await crypto.subtle.decrypt(
    { name: 'RSA-OAEP' },
    privateKey,
    encKey,
  )

  // 2) 导入 AES-GCM 密钥
  const aesKey = await crypto.subtle.importKey(
    'raw',
    rawAes,
    { name: 'AES-GCM' },
    false,
    ['decrypt'],
  )

  // 3) 解密业务数据（注意有些实现把authTag拼在ciphertext尾部，Web Crypto可自动处理）
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    ciphertext,
  )
  return new Uint8Array(plainBuf)
}

export function uint8ArrayToString(uint8Array: Uint8Array) {
  return new TextDecoder().decode(uint8Array)
}
