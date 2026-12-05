/**
 * One-off: fill the five legal documents with a solid, formatted starting
 * point (headings, <strong>, lists) and publish them. The client edits them
 * afterwards from /admin/yasal. Re-runnable — it overwrites each row.
 *
 *   npx tsx scripts/seed-legal.mts
 */
import { Pool } from "pg";
import "dotenv/config";

const EFFECTIVE = "2026-09-07";

const COMPANY = `
<p><strong>Veri Sorumlusu:</strong> (Telif)-Tanıtım-Olsun-Sitesi<br />
<strong>Adres:</strong> Kuruçeşme, Muallim Naci Cd. No:105, 34345 Beşiktaş/İstanbul<br />
<strong>Telefon:</strong> 0533 277 40 50<br />
<strong>E-posta:</strong> iletisim@telif-tanitim-olsun-sitesi.example</p>
`.trim();

const REVIEW_NOTE = `
<blockquote>Bu metin genel bir taslaktır. Yayına almadan önce bir hukuk danışmanına gözden geçirtmeniz, VERBİS kaydı, KEP adresi ve saklama sürelerini kendi işleyişinize göre güncellemeniz önerilir.</blockquote>
`.trim();

const RIGHTS = `
<h2>İlgili Kişi Olarak Haklarınız</h2>
<p>6698 sayılı Kanun'un 11. maddesi uyarınca kişisel verisi işlenen herkes şu haklara sahiptir:</p>
<ul>
  <li>Kişisel verilerinin işlenip işlenmediğini öğrenme,</li>
  <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
  <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
  <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,</li>
  <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme,</li>
  <li>Kanun'daki şartlar çerçevesinde silinmesini veya yok edilmesini isteme,</li>
  <li>Düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme,</li>
  <li>Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhe bir sonucun ortaya çıkmasına itiraz etme,</li>
  <li>Kanuna aykırı işleme nedeniyle zarara uğraması hâlinde zararın giderilmesini talep etme.</li>
</ul>
<h3>Başvuru Yöntemi</h3>
<p>Taleplerinizi, kimliğinizi tevsik edici bilgilerle birlikte <a href="mailto:iletisim@telif-tanitim-olsun-sitesi.example">iletisim@telif-tanitim-olsun-sitesi.example</a> adresine e-posta ile veya yukarıdaki işletme adresine yazılı olarak iletebilirsiniz. Başvurular en geç 30 gün içinde sonuçlandırılır.</p>
`.trim();

const docs: {
  slug: string;
  title: string;
  subtitle: string;
  bodyHtml: string;
}[] = [
  {
    slug: "kvkk",
    title: "Kişisel Verilerin Korunması ve İşlenmesi Politikası",
    subtitle:
      "6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında bilgilendirme.",
    bodyHtml: `
${REVIEW_NOTE}
<h2>1. Veri Sorumlusu</h2>
${COMPANY}
<p>(Telif)-Tanıtım-Olsun-Sitesi olarak kişisel verilerinizi, KVKK ve ilgili mevzuata uygun şekilde işliyor ve koruyoruz.</p>

<h2>2. İşlediğimiz Kişisel Veriler</h2>
<ul>
  <li><strong>Kimlik ve iletişim:</strong> ad-soyad, telefon numarası, e-posta adresi.</li>
  <li><strong>Rezervasyon:</strong> tarih, saat, kişi sayısı, özel notlarınız.</li>
  <li><strong>Görsel kayıt:</strong> işletme içindeki güvenlik kameralarına ait görüntüler.</li>
  <li><strong>İşlem güvenliği:</strong> web sitesi kullanımına ilişkin çerez ve log kayıtları.</li>
</ul>

<h2>3. İşleme Amaçları</h2>
<ul>
  <li>Rezervasyon taleplerinizi almak ve yönetmek,</li>
  <li>Sizinle iletişim kurmak ve taleplerinizi yanıtlamak,</li>
  <li>İşletme ve ziyaretçi güvenliğini sağlamak,</li>
  <li>Yasal yükümlülüklerimizi yerine getirmek,</li>
  <li>Hizmet kalitemizi ölçmek ve iyileştirmek.</li>
</ul>

<h2>4. Hukuki Sebepler</h2>
<p>Kişisel verileriniz; bir sözleşmenin kurulması veya ifası için gerekli olması, hukuki yükümlülüğümüzü yerine getirmemiz, meşru menfaatimiz ve gerektiğinde açık rızanız hukuki sebeplerine dayanılarak işlenir.</p>

<h2>5. Kişisel Verilerin Aktarılması</h2>
<p>Verileriniz yalnızca gerekli olduğu ölçüde; yetkili kamu kurum ve kuruluşlarına, hukuki süreçlerde avukatlarımıza ve hizmet aldığımız tedarikçilere (ör. barındırma sağlayıcısı) KVKK'ya uygun şekilde aktarılır. Verileriniz pazarlama amacıyla üçüncü kişilerle paylaşılmaz.</p>

<h2>6. Saklama Süreleri</h2>
<p>Kişisel verileriniz, işleme amacının gerektirdiği süre boyunca ve ilgili mevzuatta öngörülen zamanaşımı süreleri kadar saklanır; sürenin sonunda silinir, yok edilir veya anonim hâle getirilir. Güvenlik kamerası kayıtları, teknik ve idari imkânlar çerçevesinde makul bir süre (genellikle 30 gün) sonunda otomatik olarak silinir.</p>

<h2>7. Veri Güvenliği</h2>
<p>Kişisel verilerinizin hukuka aykırı işlenmesini ve verilere yetkisiz erişimi önlemek için uygun teknik ve idari tedbirleri alıyoruz.</p>

${RIGHTS}
`.trim(),
  },
  {
    slug: "kgkk",
    title: "Kamera Kayıtları ve Fiziksel Güvenlik Aydınlatma Metni",
    subtitle:
      "İşletmemizde güvenlik amacıyla kapalı devre (CCTV) görüntü kaydı yapılmaktadır.",
    bodyHtml: `
${REVIEW_NOTE}
<h2>1. Veri Sorumlusu</h2>
${COMPANY}

<h2>2. Kaydın Kapsamı</h2>
<p>İşletmemizin giriş, salon ve ortak kullanım alanlarında güvenlik amaçlı kameralar bulunmaktadır. Bu kameralar aracılığıyla ziyaretçilere ait <strong>görüntü kayıtları</strong> işlenmektedir. Ses kaydı alınmamaktadır. Tuvalet, soyunma alanı gibi özel alanlarda kamera bulunmamaktadır.</p>

<h2>3. İşleme Amacı ve Hukuki Sebep</h2>
<ul>
  <li>Ziyaretçilerin, çalışanların ve işletmenin can ve mal güvenliğini sağlamak,</li>
  <li>Olası bir uyuşmazlık veya adli olayda delil oluşturmak,</li>
  <li>İşletme düzenini korumak.</li>
</ul>
<p>Kayıtlar, veri sorumlusunun <strong>meşru menfaati</strong> ve gerektiğinde <strong>hukuki yükümlülüğün yerine getirilmesi</strong> hukuki sebeplerine dayanılarak işlenir.</p>

<h2>4. Aktarım</h2>
<p>Görüntü kayıtları yalnızca bir hukuki talep veya adli/idari soruşturma hâlinde yetkili kolluk kuvvetleri, mahkemeler ve avukatlarımızla paylaşılır. Başka hiçbir üçüncü kişiyle paylaşılmaz.</p>

<h2>5. Saklama Süresi</h2>
<p>Kayıtlar, teknik kapasite elverdiği ölçüde makul bir süre (genellikle 30 gün) saklanır ve bu sürenin sonunda yeni kayıtların üzerine yazılarak otomatik olarak silinir. Bir olaya ilişkin kayıt, ilgili süreç sonuçlanana kadar ayrıca saklanabilir.</p>

<h2>6. Bilgilendirme</h2>
<p>İşletme girişinde ve kameralı alanlarda bu doğrultuda bilgilendirme levhaları bulunmaktadır.</p>

${RIGHTS}
`.trim(),
  },
  {
    slug: "aydinlatma-metni",
    title: "Aydınlatma Metni",
    subtitle:
      "Rezervasyon ve iletişim talepleriniz kapsamında KVKK m.10 uyarınca aydınlatma.",
    bodyHtml: `
${REVIEW_NOTE}
<h2>1. Veri Sorumlusu</h2>
${COMPANY}

<h2>2. Hangi Verileri İşliyoruz?</h2>
<p>Bize bir rezervasyon veya iletişim talebi ilettiğinizde şu verileriniz işlenir:</p>
<ul>
  <li>Ad-soyad,</li>
  <li>Telefon numarası ve/veya e-posta adresi,</li>
  <li>Rezervasyon tarihi, saati, kişi sayısı,</li>
  <li>Talebinize eklediğiniz özel notlar.</li>
</ul>

<h2>3. İşleme Amacı</h2>
<ul>
  <li>Rezervasyon talebinizi değerlendirmek ve onaylamak,</li>
  <li>Sizinle rezervasyon hakkında iletişim kurmak,</li>
  <li>Talep ve şikâyetlerinizi yönetmek.</li>
</ul>

<h2>4. Hukuki Sebep</h2>
<p>Verileriniz, <strong>sözleşmenin kurulması veya ifası için gerekli olması</strong> ve <strong>veri sorumlusunun meşru menfaati</strong> hukuki sebeplerine dayanılarak işlenir. Ticari elektronik ileti (kampanya, duyuru) göndermemiz için ayrıca <strong>açık rızanız</strong> alınır ve bu rızayı dilediğiniz zaman geri çekebilirsiniz.</p>

<h2>5. Aktarım</h2>
<p>Verileriniz; web sitesi ve rezervasyon altyapımızı sağlayan hizmet sağlayıcılarımıza ve yasal olarak yetkili kamu kurumlarına, yalnızca gerekli olduğu ölçüde aktarılır.</p>

<h2>6. Saklama Süresi</h2>
<p>Rezervasyon kayıtları, ilgili mevzuattaki zamanaşımı süreleri boyunca saklanır ve sürenin sonunda silinir.</p>

${RIGHTS}
`.trim(),
  },
  {
    slug: "gizlilik-politikasi",
    title: "Gizlilik Politikası",
    subtitle: "Bu web sitesini kullanırken verileriniz nasıl işleniyor?",
    bodyHtml: `
${REVIEW_NOTE}
<h2>1. Genel</h2>
<p>Bu Gizlilik Politikası, (Telif)-Tanıtım-Olsun-Sitesi web sitesini ziyaret ettiğinizde kişisel verilerinizin nasıl toplandığını, kullanıldığını ve korunduğunu açıklar. Veri sorumlusu bilgileri:</p>
${COMPANY}

<h2>2. Topladığımız Bilgiler</h2>
<ul>
  <li><strong>Sizin verdiğiniz bilgiler:</strong> rezervasyon veya iletişim formuna girdiğiniz ad, telefon, e-posta ve notlar.</li>
  <li><strong>Otomatik toplanan bilgiler:</strong> IP adresi, tarayıcı türü, ziyaret edilen sayfalar ve çerezler aracılığıyla elde edilen kullanım verileri.</li>
</ul>

<h2>3. Bilgileri Nasıl Kullanıyoruz?</h2>
<ul>
  <li>Rezervasyon ve iletişim taleplerinizi yanıtlamak,</li>
  <li>Web sitesinin çalışmasını ve güvenliğini sağlamak,</li>
  <li>Site kullanımını anlamak ve deneyimi iyileştirmek,</li>
  <li>Yasal yükümlülüklerimizi yerine getirmek.</li>
</ul>

<h2>4. Çerezler</h2>
<p>Sitemizde zorunlu ve isteğe bağlı çerezler kullanılmaktadır. Ayrıntılar için <a href="/cerez-politikasi">Çerez Politikası</a> sayfamıza bakabilirsiniz.</p>

<h2>5. Üçüncü Taraflar</h2>
<p>Verileriniz; barındırma (hosting) ve altyapı hizmeti aldığımız sağlayıcılar ile yasal olarak yetkili kurumlar dışında üçüncü kişilerle paylaşılmaz, satılmaz.</p>

<h2>6. Veri Güvenliği ve Saklama</h2>
<p>Verilerinizi korumak için uygun teknik ve idari tedbirleri alıyoruz. Veriler, işleme amacının gerektirdiği ve mevzuatın öngördüğü süre boyunca saklanır.</p>

<h2>7. Değişiklikler</h2>
<p>Bu politika zaman zaman güncellenebilir. Güncel sürüm her zaman bu sayfada yayımlanır.</p>

${RIGHTS}
`.trim(),
  },
  {
    slug: "cerez-politikasi",
    title: "Çerez Politikası",
    subtitle:
      "Sitemizde kullanılan çerezler ve tercihlerinizi nasıl yönetebilirsiniz.",
    bodyHtml: `
${REVIEW_NOTE}
<h2>1. Çerez Nedir?</h2>
<p>Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınıza kaydedilen küçük metin dosyalarıdır. Sitenin düzgün çalışmasına ve tercihlerinizin hatırlanmasına yardımcı olur.</p>

<h2>2. Kullandığımız Çerez Türleri</h2>
<ul>
  <li><strong>Zorunlu çerezler:</strong> Sitenin temel işlevleri, oturum yönetimi ve güvenliği için gereklidir; devre dışı bırakılamaz.</li>
  <li><strong>Tercih çerezleri:</strong> Dil, görünüm gibi seçimlerinizi hatırlar.</li>
  <li><strong>Analitik çerezler:</strong> Ziyaretçilerin siteyi nasıl kullandığını anlamamıza yardımcı olur. Bu çerezler yalnızca açık rızanızla çalışır.</li>
</ul>

<h2>3. Çerezleri Nasıl Yönetebilirsiniz?</h2>
<p>Tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezleri engellemeniz hâlinde sitenin bazı bölümleri düzgün çalışmayabilir. Yaygın tarayıcıların çerez ayarları:</p>
<ul>
  <li><a href="https://support.google.com/chrome/answer/95647">Google Chrome</a></li>
  <li><a href="https://support.mozilla.org/tr/kb/cerezleri-silme-web-sitelerinin-bilgilerini-kaldirma">Mozilla Firefox</a></li>
  <li><a href="https://support.apple.com/tr-tr/guide/safari/sfri11471/mac">Apple Safari</a></li>
  <li><a href="https://support.microsoft.com/tr-tr/microsoft-edge">Microsoft Edge</a></li>
</ul>

<h2>4. Daha Fazla Bilgi</h2>
<p>Kişisel verilerinizin işlenmesi hakkında ayrıntılı bilgi için <a href="/gizlilik-politikasi">Gizlilik Politikası</a> ve <a href="/kvkk">KVKK Politikası</a> sayfalarımıza bakabilirsiniz.</p>
`.trim(),
  },
];

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const now = new Date();
for (const d of docs) {
  const res = await pool.query(
    `UPDATE legal_pages
       SET title = $2, subtitle = $3, "bodyHtml" = $4,
           status = 'PUBLISHED',
           "effectiveDate" = $5::timestamp,
           "publishedAt" = $6, "updatedAt" = $6
     WHERE slug = $1`,
    // "effectiveDate" is `timestamp without time zone`; write it verbatim so it
    // reads back as the same calendar day regardless of server timezone.
    [d.slug, d.title, d.subtitle, d.bodyHtml, `${EFFECTIVE} 00:00:00`, now],
  );
  console.log(`${d.slug}: ${res.rowCount} row(s) updated`);
}
await pool.end();
