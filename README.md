# KARYA

**Kurumsal Aksiyon ve Risk Yönetim Aracı**

KARYA, kurumlarda tespit edilen sorunların kayıt altına alınmasını, bu sorunların oluşturabileceği risklerin değerlendirilmesini ve iyileştirici aksiyonların takip edilmesini sağlayan web tabanlı bir risk yönetim uygulamasıdır.

## Projenin Amacı

Projenin amacı, kurumların farklı departmanlarında ortaya çıkan sorunları merkezi bir sistem üzerinden takip edebilmesini sağlamaktır.

Uygulama sayesinde kullanıcılar:

- Kurumsal sorunları kayıt altına alabilir.
- Sorunun oluşturabileceği riski tanımlayabilir.
- Gerçekleşme olasılığı ve etki değerlerini belirleyebilir.
- Risk puanını ve seviyesini otomatik olarak hesaplayabilir.
- Önerilen aksiyon planını kaydedebilir.
- Sorumlu birimi ve hedef çözüm tarihini belirleyebilir.
- Risk kayıtlarını düzenleyebilir, silebilir ve filtreleyebilir.
- Riskleri 5×5 risk matrisi üzerinde görüntüleyebilir.

## Kullanılan Teknolojiler

- React
- JavaScript
- Vite
- CSS
- LocalStorage
- HTML
- GitHub
- Netlify

## Özellikler

- Risk kaydı ekleme
- Risk kayıtlarını listeleme
- Risk kaydı güncelleme
- Risk kaydı silme
- LocalStorage ile veri saklama
- Durum ve kategori filtreleme
- Metin tabanlı arama
- Otomatik risk puanı hesaplama
- Risk seviyesi sınıflandırması
- Kritik risk sayacı
- Çözülen risk sayacı
- Geciken aksiyon sayacı
- 5×5 kurumsal risk matrisi
- Mobil cihazlarla uyumlu responsive tasarım

## Risk Puanlama Sistemi

Risk puanı aşağıdaki formülle hesaplanmaktadır:

```text
Risk Puanı = Gerçekleşme Olasılığı × Risk Etkisi
## Kurulum

Projeyi bilgisayarınızda çalıştırmak için:

```bash
git clone
https://github.com/miydi/karya-risk-management.git
cd risk-lab
npm install
npm run dev
risk-lab/
├── public/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
https://willowy-fairy-a6b855.netlify.app/
Ezgi Çelebi
Bilgisayar Mühendisliği Öğrencisi