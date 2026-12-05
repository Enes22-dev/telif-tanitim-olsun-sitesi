# (Telif)-Tanıtım-Olsun-Sitesi

Bir işletmenin tanıtım sitesini ve içerik panelini aynı uygulamada geliştirdim. Başlangıç noktası basitti. Ziyaretçi mekânı tanımak, çalışma saatlerini görmek ve rezervasyon için nasıl iletişime geçeceğini öğrenmek istiyor. İşletme tarafında ise bu bilgileri güncellemenin yolu her seferinde kod değiştirmek olmamalı.

Bu depo, geliştirmesini tamamladığım projenin portföy sürümüdür. Özgün işletme adını, logoyu ve görselleri telif ve kullanım haklarına saygı göstermek için bu depoda paylaşmıyorum. Demo görselleri, kısa tanıtım klibi ve örnek sayfa içerikleri bu sürüm için hazırlandı.

## Ziyaretçi deneyimi

Ana sayfa, tanıtım videosundan mekân hakkında bilgi veren bölümlere ve rezervasyon bağlantılarına geçiyor. Hakkımızda ve yasal metin sayfaları aynı içerik yönetiminden besleniyor. Rezervasyon sayfası, panelde tanımlandığında çalışma saatleri, telefon ve yol tarifi bilgilerini gösteriyor. Demo verisinde telefon ve harita bağlantıları kurgusal işletmenin yanında gerçek bir adres veya numara görünmemesi için boş bırakıldı.

Türkçe, İngilizce ve Arapça destekleniyor. Dil tercihi bir çerezle saklandığından sayfa adresi dil değiştirirken aynı kalıyor. Arapça metinler sağdan sola yerleşimle gösteriliyor.

## Yönetim paneli

- Ana sayfanın tanıtım alanını, içerik bölümlerini ve yönlendirme düğmelerini düzenleme
- Çalışma saatleri, iletişim bilgileri, rezervasyon metinleri ve site ayarlarını güncelleme
- Masaüstü ve mobil görselleri, videoları ve sayfa arka planlarını medya kütüphanesinden yönetme
- Hakkımızda ve yasal sayfaları düzenleme ve içerikleri ziyaretçi görünümünde önizleme

İçerik düzenleyici ve site aynı veritabanı şemasını kullanıyor. Yüklenen dosyalar bir medya dizininde saklanıyor ve içerik kayıtları bu dosyalara bağlanıyor. Zengin metin içerikleri gösterimden önce temizleniyor. Video için poster ve optimize edilmiş sürüm desteği var.

## Proje yapısı

| Dizin | İçerik |
| --- | --- |
| `src/app/(site)` | Ziyaretçi sayfaları |
| `src/app/admin` | Yönetim paneli ve önizleme |
| `src/components/site` | Tanıtım sayfalarının arayüz bileşenleri |
| `src/lib` | İçerik, dil, medya ve uygulama yardımcıları |
| `prisma` | PostgreSQL şeması, migration dosyaları ve demo verisi |
| `e2e` | Playwright ziyaretçi ve panel senaryoları |

Uygulama Next.js App Router, React ve TypeScript ile geliştirildi. Veri erişiminde PostgreSQL ve Prisma kullanılıyor.

## Yerel kurulum

Yerel bir PostgreSQL veritabanı oluştur. `.env.example` dosyasını `.env` olarak kopyalayıp `DATABASE_URL` değerini doldur. `AUTH_URL` ve `NEXT_PUBLIC_SITE_URL` için yerel site adresini kullan. `AUTH_SECRET` ile `PREVIEW_TOKEN_SECRET` için ayrı değerler oluştur ve `UPLOADS_DIR` alanına yazılabilir bir yerel klasör gir.

```bash
npm ci
npm run db:deploy
npm run db:seed
npm run admin:create
npm run dev
```

Ziyaretçi sitesi `http://localhost:3000`, yönetim girişi `http://localhost:3000/admin/login` üzerinden açılır. `db:seed`, depodaki kurgusal içerikleri ve medya dosyalarını yerel kurulumuna yükler. `admin:create` yönetici e-postasını, rolünü ve parolasını etkileşimli olarak ister.

## Doğrulama

```bash
npx next typegen
npm run typecheck
npm run lint
```

Portföy kopyasında TypeScript kontrolü tamamlandı. Playwright senaryoları için yerel veritabanı ve ilgili test ortamı ayarları gerekir. Canlı harita, rezervasyon iletişimi ve dış servis bağlantıları bu yayımlanan kopyada doğrulanmadı.

## Lisans

Copyright © 2026 Enes22-dev. Projenin kaynak kodu ve belgeleri [MIT Lisansı](LICENSE) kapsamında yayımlanır. Üçüncü taraf bağımlılıkların kendi lisansları geçerlidir.
