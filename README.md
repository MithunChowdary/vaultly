# 🔐 Vaultly - Zero-Knowledge Local Secret Locker

Vaultly is a premium, client-side encrypted vault designed to keep your sensitive data safe. Built with the **Zero-Knowledge** principle, your master password and secrets never leave your device.

![Vaultly Preview](https://via.placeholder.com/800x450?text=Vaultly+Premium+UI)

## ✨ Features

- **AES-256 Encryption**: High-grade security for all your secrets.
- **PBKDF2 Key Derivation**: Industry-standard password hashing with random salts.
- **Zero-Knowledge**: No data is ever sent to a server. Your browser is the vault.
- **Premium UI**: Sleek glassmorphic design with Light/Dark mode support.
- **Export/Import**: Keep physical backups of your encrypted data (`.vlt` files).
- **Auto-Lock & Panic Button**: Instantly locks when you switch tabs or hit `ESC`.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Framer Motion, Lucide React.
- **Security**: Crypto-js, Zxcvbn (Password Strength).
- **Backend**: Node.js, Express, MongoDB (Visitor tracking only).

## 🚀 Deployment

### 1. Backend
- Host on Render/Railway.
- Set `MONGO_URI` in environment variables.

### 2. Frontend
- Host on Vercel/Netlify.
- Set `VITE_API_URL` to your backend URL.

## 📝 License
MIT License. Built with ❤️ by MithunChowdary.
