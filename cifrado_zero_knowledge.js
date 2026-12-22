// Cifrado Zero-Knowledge opcional para lectura estatica web (Web Crypto API: AES-256-GCM + PBKDF2-SHA256 600,000 iter).
// Limites: no permite busqueda en servidor, expone tamanos/fechas y depende de la fuerza de la passphrase.
// Cero claves o contraseñas embebidas en codigo.
window.CIFRADO_ZK = {
  async deriveKey(passphrase, saltBytes) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: saltBytes, iterations: 600000, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  },
  async decryptText(b64Ct, b64Salt, b64Iv, passphrase) {
    const toBytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const key = await this.deriveKey(passphrase, toBytes(b64Salt));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toBytes(b64Iv) }, key, toBytes(b64Ct));
    return new TextDecoder().decode(plain);
  }
};
