# Sprint Risk Radar

Aplikasi Atlassian Forge untuk Codegeist yang membantu tim Jira mendeteksi risiko sprint sejak dini — misalnya issue yang tersendat, beban kerja tidak seimbang, dan target sprint yang terancam tidak tercapai.

## Status

Repositori publik untuk pengembangan dan submisi Codegeist. Kode aplikasi Forge ditambahkan pada tahap pengembangan berikutnya.

## Prasyarat

- Node.js versi LTS
- Akun Atlassian dengan akses ke situs Jira Cloud untuk pengembangan
- Forge CLI: `npm install -g @forge/cli`

## Setup lokal

1. Clone repositori ini.
2. Buat API token Atlassian di https://id.atlassian.com/manage-profile/security/api-tokens
3. Login Forge CLI dengan email dan API token tersebut:

   ```bash
   forge login
   ```

   Atau gunakan variabel lingkungan (jangan pernah commit nilainya):

   ```bash
   export FORGE_EMAIL="email-anda@example.com"
   export FORGE_API_TOKEN="<api-token-anda>"
   ```

4. Setelah kode Forge tersedia, jalankan `forge deploy` lalu `forge install` ke situs pengembangan.

## Keamanan

- Jangan commit API token, kata sandi, atau file `.env` ke repositori ini.
- `.gitignore` Node sudah disertakan; pastikan rahasia hanya disimpan di mesin lokal atau secret manager.
- Jika token terlanjur tersebar, segera cabut (revoke) dari halaman API tokens Atlassian dan buat yang baru.

## Lisensi

Belum ditentukan.
