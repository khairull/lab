# Lab Sains Virtual Interaktif (Fisika & Biologi 3D)

Koleksi laboratorium virtual interaktif berbasis Web / Three.js WebGL untuk tingkat **SMA/MA (Kurikulum Merdeka · Keputusan Kepala BSKAP Kemendikdasmen No. 046/H/KR/2025)**.

## Struktur Direktori

- **`labfisika/`** — Laboratorium Fisika Interaktif (Kelas X, XI, XII & alat bantu belajar lokal via `jalankan-lokal.bat`).
- **`labbiologi/`** — Laboratorium Biologi 3D WebGL (18 topik aktif lintas Kelas X–XII dengan 70 lab 3D lepas-pasang/simulasi + uji pemahaman C3–C5 berstimulus per topik).

## Menjalankan Secara Lokal

Buka server HTTP statis di dalam direktori yang diinginkan, misalnya:

```bash
python -m http.server 8765 --directory labbiologi
```

Lalu akses `http://localhost:8765` di browser.
