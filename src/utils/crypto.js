import * as CryptoJS from 'crypto-js';

/**
 * Derives a strong key from a password using PBKDF2
 */
export const deriveKey = (password, salt) => {
  return CryptoJS.PBKDF2(password, CryptoJS.enc.Hex.parse(salt), {
    keySize: 256 / 32,
    iterations: 1000
  });
};

/**
 * Encrypts a message using a password
 */
export const encryptSecret = (message, password) => {
  try {
    const salt = CryptoJS.lib.WordArray.random(128 / 8);
    const iv = CryptoJS.lib.WordArray.random(128 / 8);
    
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: 1000
    });

    const encrypted = CryptoJS.AES.encrypt(message, key, {
      iv: iv,
      padding: CryptoJS.pad.Pkcs7,
      mode: CryptoJS.mode.CBC
    });

    return JSON.stringify({
      ct: encrypted.toString(),
      iv: iv.toString(),
      s: salt.toString()
    });
  } catch (err) {
    console.error('Encryption error:', err);
    throw err;
  }
};

/**
 * Decrypts a message using a password
 */
export const decryptSecret = (encryptedPayload, password) => {
  try {
    if (encryptedPayload.startsWith('{')) {
      const payload = JSON.parse(encryptedPayload);
      const salt = CryptoJS.enc.Hex.parse(payload.s);
      const iv = CryptoJS.enc.Hex.parse(payload.iv);
      
      const key = CryptoJS.PBKDF2(password, salt, {
        keySize: 256 / 32,
        iterations: 1000
      });

      const bytes = CryptoJS.AES.decrypt(payload.ct, key, {
        iv: iv,
        padding: CryptoJS.pad.Pkcs7,
        mode: CryptoJS.mode.CBC
      });

      const originalText = bytes.toString(CryptoJS.enc.Utf8);
      return originalText || null;
    } else {
      // Legacy fallback for simple AES
      const bytes = CryptoJS.AES.decrypt(encryptedPayload, password);
      return bytes.toString(CryptoJS.enc.Utf8) || null;
    }
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

/**
 * Master Password Verification
 */
export const setupMasterPassword = (password) => {
  const salt = CryptoJS.lib.WordArray.random(128 / 8).toString();
  const hash = CryptoJS.SHA256(password + salt).toString();
  localStorage.setItem('vaultly_config', JSON.stringify({ salt, hash }));
};

export const verifyMasterPassword = (password) => {
  const configStr = localStorage.getItem('vaultly_config');
  if (!configStr) return true; // Should not happen if app state is correct
  const config = JSON.parse(configStr);
  const hash = CryptoJS.SHA256(password + config.salt).toString();
  return hash === config.hash;
};

export const isVaultInitialized = () => {
  return localStorage.getItem('vaultly_config') !== null;
};

export const saveToLocal = (secrets) => {
  localStorage.setItem('vaultly_secrets', JSON.stringify(secrets));
};

export const loadFromLocal = () => {
  const data = localStorage.getItem('vaultly_secrets');
  return data ? JSON.parse(data) : [];
};

export const verifyIntegrity = () => {
  try {
    const data = localStorage.getItem('vaultly_secrets');
    if (!data) return true;
    const secrets = JSON.parse(data);
    return Array.isArray(secrets);
  } catch (e) {
    return false;
  }
};
