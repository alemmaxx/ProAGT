# ProAGT

App untuk Authorised Gas Tester: kira pengudaraan, rekod bacaan gas, ambil gambar site, sign, report PDF dan invoice PDF.

Data disimpan dalam telefon sahaja. Internet hanya digunakan untuk semak versi app.

## Pasang

APK terkini: [ProAGT.apk](https://github.com/alemmaxx/ProAGT/releases/latest/download/ProAGT.apk)

## Fail

- `app`: skrin app
- `kongsi`: kamera, pemilih gambar, kongsi fail dan auto update

## Bina APK

Setiap perubahan dalam `app` atau `kongsi` bina APK secara automatik (tab **Actions**).

Dua secret perlu ada di **Settings > Secrets and variables > Actions**:

- `SIGNING_KEY`: kunci tandatangan (base64)
- `SIGNING_PASS`: kata laluan kunci

Tanpa dua secret ini, hanya APK ujian dibina. Jangan simpan fail kunci dalam repo.
