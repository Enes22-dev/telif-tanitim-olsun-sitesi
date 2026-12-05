/**
 * Fill the `i18n` (English + Arabic) overrides on every translatable row of
 * `prisma/seed-data/snapshot.json`. Run after `scripts/dump-seed.mts` whenever
 * the Turkish content changes, then commit the snapshot.
 *
 *   npx tsx scripts/seed-i18n.mts
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(HERE, "..", "prisma", "seed-data", "snapshot.json");

type Bag = { en?: Record<string, string>; ar?: Record<string, string> };

// ── Legal bodies ────────────────────────────────────────────────────────────
const legalReviewEn = `<blockquote>This text is a general template. Before publishing, have it reviewed by a lawyer and update the VERBİS registration, KEP address and retention periods to match your operations.</blockquote>`;
const legalReviewAr = `<blockquote>هذا النص نموذج عام. قبل النشر، يُرجى مراجعته من قِبل محامٍ وتحديث تسجيل VERBİS وعنوان KEP ومدد الاحتفاظ بما يتوافق مع عملياتكم.</blockquote>`;

const companyEn = `<p><strong>Data Controller:</strong> (Telif)-Tanıtım-Olsun-Sitesi<br />
<strong>Address:</strong> Kuruçeşme, Muallim Naci Cd. No:105, 34345 Beşiktaş/İstanbul<br />
<strong>Phone:</strong> 0533 277 40 50<br />
<strong>E-mail:</strong> iletisim@telif-tanitim-olsun-sitesi.example</p>`;
const companyAr = `<p><strong>مسؤول البيانات:</strong> (Telif)-Tanıtım-Olsun-Sitesi<br />
<strong>العنوان:</strong> Kuruçeşme, Muallim Naci Cd. No:105, 34345 Beşiktaş/İstanbul<br />
<strong>الهاتف:</strong> 0533 277 40 50<br />
<strong>البريد الإلكتروني:</strong> iletisim@telif-tanitim-olsun-sitesi.example</p>`;

const rightsEn = `<h2>Your Rights as a Data Subject</h2>
<p>Under Article 11 of Law No. 6698, everyone whose personal data is processed has the right to:</p>
<ul>
  <li>learn whether their personal data is processed;</li>
  <li>request information if it has been processed;</li>
  <li>learn the purpose of processing and whether the data is used accordingly;</li>
  <li>know the third parties to whom the data is transferred, in Türkiye or abroad;</li>
  <li>request correction of incomplete or inaccurate data;</li>
  <li>request erasure or destruction within the conditions of the Law;</li>
  <li>request that corrections, erasures and destructions be notified to third parties the data was transferred to;</li>
  <li>object to a result against them arising from analysis solely by automated systems;</li>
  <li>claim compensation for damage arising from unlawful processing.</li>
</ul>
<h3>How to Apply</h3>
<p>You may send your requests, together with information verifying your identity, to <a href="mailto:iletisim@telif-tanitim-olsun-sitesi.example">iletisim@telif-tanitim-olsun-sitesi.example</a> or in writing to the address above. Applications are concluded within 30 days at the latest.</p>`;
const rightsAr = `<h2>حقوقك بصفتك صاحب البيانات</h2>
<p>وفقاً للمادة 11 من القانون رقم 6698، يحق لكل من تُعالَج بياناته الشخصية:</p>
<ul>
  <li>معرفة ما إذا كانت بياناته الشخصية تُعالَج؛</li>
  <li>طلب معلومات إذا كانت قد عولجت؛</li>
  <li>معرفة الغرض من المعالجة وما إذا كانت البيانات تُستخدم وفقاً له؛</li>
  <li>معرفة الأطراف الثالثة التي نُقلت إليها البيانات داخل تركيا أو خارجها؛</li>
  <li>طلب تصحيح البيانات الناقصة أو غير الصحيحة؛</li>
  <li>طلب حذف البيانات أو إتلافها ضمن شروط القانون؛</li>
  <li>طلب إبلاغ الأطراف الثالثة بعمليات التصحيح والحذف والإتلاف؛</li>
  <li>الاعتراض على نتيجة غير مواتية ناتجة عن تحليل آلي بحت؛</li>
  <li>المطالبة بالتعويض عن الأضرار الناجمة عن المعالجة غير القانونية.</li>
</ul>
<h3>كيفية التقديم</h3>
<p>يمكنك إرسال طلباتك مع ما يثبت هويتك إلى <a href="mailto:iletisim@telif-tanitim-olsun-sitesi.example">iletisim@telif-tanitim-olsun-sitesi.example</a> أو كتابةً إلى العنوان أعلاه. تُنجَز الطلبات خلال 30 يوماً كحد أقصى.</p>`;

const legalEn: Record<string, Bag["en"]> = {
  kvkk: {
    title: "Personal Data Protection and Processing Policy",
    subtitle:
      "Information under the Turkish Personal Data Protection Law (KVKK, Law No. 6698).",
    bodyHtml: `${legalReviewEn}
<h2>1. Data Controller</h2>${companyEn}
<p>As (Telif)-Tanıtım-Olsun-Sitesi, we process and protect your personal data in accordance with the KVKK and related legislation.</p>
<h2>2. Personal Data We Process</h2>
<ul>
  <li><strong>Identity and contact:</strong> name, phone number, e-mail address.</li>
  <li><strong>Reservation:</strong> date, time, number of guests, your notes.</li>
  <li><strong>Visual records:</strong> footage from the security cameras on the premises.</li>
  <li><strong>Transaction security:</strong> cookie and log records relating to use of the website.</li>
</ul>
<h2>3. Purposes of Processing</h2>
<ul>
  <li>to receive and manage your reservation requests;</li>
  <li>to communicate with you and answer your requests;</li>
  <li>to ensure the safety of the venue and its visitors;</li>
  <li>to fulfil our legal obligations;</li>
  <li>to measure and improve our service quality.</li>
</ul>
<h2>4. Legal Grounds</h2>
<p>Your personal data is processed on the grounds that it is necessary for the establishment or performance of a contract, that we must fulfil a legal obligation, our legitimate interest, and where required your explicit consent.</p>
<h2>5. Transfer of Personal Data</h2>
<p>Your data is transferred, only to the extent necessary and in accordance with the KVKK, to authorised public institutions, to our lawyers in legal proceedings, and to the suppliers we work with (e.g. our hosting provider). Your data is not shared with third parties for marketing purposes.</p>
<h2>6. Retention Periods</h2>
<p>Your personal data is kept for as long as the purpose of processing requires and for the limitation periods set out in the relevant legislation; at the end of that period it is deleted, destroyed or anonymised. Security camera footage is automatically deleted after a reasonable period (generally 30 days) as technical and administrative means allow.</p>
<h2>7. Data Security</h2>
<p>We take appropriate technical and administrative measures to prevent unlawful processing of your personal data and unauthorised access to it.</p>
${rightsEn}`,
  },
  kgkk: {
    title: "CCTV and Physical Security Information Notice",
    subtitle:
      "Closed-circuit (CCTV) video recording is carried out on our premises for security purposes.",
    bodyHtml: `${legalReviewEn}
<h2>1. Data Controller</h2>${companyEn}
<h2>2. Scope of Recording</h2>
<p>There are security cameras at the entrance, the lounge and the common areas of our venue. <strong>Video recordings</strong> of visitors are processed through these cameras. No audio is recorded. There are no cameras in private areas such as toilets or changing areas.</p>
<h2>3. Purpose and Legal Ground</h2>
<ul>
  <li>to ensure the safety of life and property of visitors, employees and the business;</li>
  <li>to create evidence in a possible dispute or judicial event;</li>
  <li>to maintain order on the premises.</li>
</ul>
<p>The recordings are processed on the grounds of the data controller's <strong>legitimate interest</strong> and, where required, the <strong>fulfilment of a legal obligation</strong>.</p>
<h2>4. Transfer</h2>
<p>Video recordings are shared only with authorised law-enforcement bodies, courts and our lawyers, and only in the event of a legal request or a judicial/administrative investigation. They are not shared with any other third party.</p>
<h2>5. Retention Period</h2>
<p>Recordings are kept for a reasonable period (generally 30 days) as far as technical capacity allows and are then automatically deleted by being overwritten. A recording relating to an incident may be kept separately until the relevant process is concluded.</p>
<h2>6. Notice</h2>
<p>Information signs to this effect are displayed at the entrance and in the areas covered by cameras.</p>
${rightsEn}`,
  },
  "aydinlatma-metni": {
    title: "Privacy Notice",
    subtitle:
      "Notice under Article 10 of the KVKK regarding your reservation and contact requests.",
    bodyHtml: `${legalReviewEn}
<h2>1. Data Controller</h2>${companyEn}
<h2>2. Which Data Do We Process?</h2>
<p>When you send us a reservation or contact request, the following data is processed:</p>
<ul>
  <li>name;</li>
  <li>phone number and/or e-mail address;</li>
  <li>reservation date, time and number of guests;</li>
  <li>any notes you add to your request.</li>
</ul>
<h2>3. Purpose of Processing</h2>
<ul>
  <li>to evaluate and confirm your reservation request;</li>
  <li>to contact you about your reservation;</li>
  <li>to manage your requests and complaints.</li>
</ul>
<h2>4. Legal Ground</h2>
<p>Your data is processed on the grounds that it is <strong>necessary for the establishment or performance of a contract</strong> and the <strong>legitimate interest of the data controller</strong>. Your <strong>explicit consent</strong> is obtained separately for us to send commercial electronic messages (campaigns, announcements), and you may withdraw that consent at any time.</p>
<h2>5. Transfer</h2>
<p>Your data is transferred, only to the extent necessary, to the service providers that operate our website and reservation infrastructure and to legally authorised public institutions.</p>
<h2>6. Retention Period</h2>
<p>Reservation records are kept for the limitation periods in the relevant legislation and deleted at the end of that period.</p>
${rightsEn}`,
  },
  "gizlilik-politikasi": {
    title: "Privacy Policy",
    subtitle: "How is your data processed when you use this website?",
    bodyHtml: `${legalReviewEn}
<h2>1. General</h2>
<p>This Privacy Policy explains how your personal data is collected, used and protected when you visit the (Telif)-Tanıtım-Olsun-Sitesi website. Data controller details:</p>${companyEn}
<h2>2. Information We Collect</h2>
<ul>
  <li><strong>Information you provide:</strong> the name, phone, e-mail and notes you enter in the reservation or contact form.</li>
  <li><strong>Automatically collected information:</strong> IP address, browser type, pages visited and usage data obtained through cookies.</li>
</ul>
<h2>3. How We Use the Information</h2>
<ul>
  <li>to answer your reservation and contact requests;</li>
  <li>to keep the website working and secure;</li>
  <li>to understand site usage and improve the experience;</li>
  <li>to fulfil our legal obligations.</li>
</ul>
<h2>4. Cookies</h2>
<p>Our site uses essential and optional cookies. See our <a href="/cerez-politikasi">Cookie Policy</a> for details.</p>
<h2>5. Third Parties</h2>
<p>Your data is not shared with or sold to third parties other than the providers from whom we receive hosting and infrastructure services and legally authorised institutions.</p>
<h2>6. Data Security and Retention</h2>
<p>We take appropriate technical and administrative measures to protect your data. Data is kept for as long as the purpose of processing requires and the legislation prescribes.</p>
<h2>7. Changes</h2>
<p>This policy may be updated from time to time. The current version is always published on this page.</p>
${rightsEn}`,
  },
  "cerez-politikasi": {
    title: "Cookie Policy",
    subtitle: "The cookies used on our site and how to manage your preferences.",
    bodyHtml: `${legalReviewEn}
<h2>1. What Is a Cookie?</h2>
<p>Cookies are small text files stored in your browser when you visit a website. They help the site work properly and remember your preferences.</p>
<h2>2. Types of Cookies We Use</h2>
<ul>
  <li><strong>Essential cookies:</strong> required for the site's basic functions, session management and security; they cannot be disabled.</li>
  <li><strong>Preference cookies:</strong> remember choices such as language and appearance.</li>
  <li><strong>Analytics cookies:</strong> help us understand how visitors use the site. These cookies run only with your explicit consent.</li>
</ul>
<h2>3. How Can You Manage Cookies?</h2>
<p>You can delete or block cookies from your browser settings. If you block essential cookies, some parts of the site may not work properly. Cookie settings for common browsers:</p>
<ul>
  <li><a href="https://support.google.com/chrome/answer/95647">Google Chrome</a></li>
  <li><a href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox">Mozilla Firefox</a></li>
  <li><a href="https://support.apple.com/en-us/guide/safari/sfri11471/mac">Apple Safari</a></li>
  <li><a href="https://support.microsoft.com/en-us/microsoft-edge">Microsoft Edge</a></li>
</ul>
<h2>4. More Information</h2>
<p>For details about the processing of your personal data, see our <a href="/gizlilik-politikasi">Privacy Policy</a> and <a href="/kvkk">KVKK Policy</a>.</p>`,
  },
};

const legalAr: Record<string, Bag["ar"]> = {
  kvkk: {
    title: "سياسة حماية ومعالجة البيانات الشخصية",
    subtitle: "معلومات بموجب قانون حماية البيانات الشخصية التركي (KVKK رقم 6698).",
    bodyHtml: `${legalReviewAr}
<h2>1. مسؤول البيانات</h2>${companyAr}
<p>نحن في (Telif)-Tanıtım-Olsun-Sitesi نعالج بياناتك الشخصية ونحميها وفقاً لقانون KVKK والتشريعات ذات الصلة.</p>
<h2>2. البيانات الشخصية التي نعالجها</h2>
<ul>
  <li><strong>الهوية والتواصل:</strong> الاسم، رقم الهاتف، البريد الإلكتروني.</li>
  <li><strong>الحجز:</strong> التاريخ، الوقت، عدد الضيوف، ملاحظاتك.</li>
  <li><strong>التسجيلات المرئية:</strong> لقطات كاميرات الأمن داخل المكان.</li>
  <li><strong>أمن المعاملات:</strong> سجلات ملفات تعريف الارتباط والسجلات المتعلقة باستخدام الموقع.</li>
</ul>
<h2>3. أغراض المعالجة</h2>
<ul>
  <li>استلام طلبات الحجز وإدارتها؛</li>
  <li>التواصل معك والرد على طلباتك؛</li>
  <li>ضمان سلامة المكان وزواره؛</li>
  <li>الوفاء بالتزاماتنا القانونية؛</li>
  <li>قياس جودة خدماتنا وتحسينها.</li>
</ul>
<h2>4. الأسس القانونية</h2>
<p>تُعالَج بياناتك الشخصية على أساس أنها ضرورية لإبرام عقد أو تنفيذه، والوفاء بالتزام قانوني، والمصلحة المشروعة، وعند الاقتضاء موافقتك الصريحة.</p>
<h2>5. نقل البيانات الشخصية</h2>
<p>تُنقَل بياناتك، بالقدر اللازم فقط ووفقاً لقانون KVKK، إلى الجهات العامة المختصة، وإلى محامينا في الإجراءات القانونية، وإلى الموردين الذين نتعامل معهم (مثل مزوّد الاستضافة). لا تتم مشاركة بياناتك مع أطراف ثالثة لأغراض تسويقية.</p>
<h2>6. مدد الاحتفاظ</h2>
<p>يُحتفَظ ببياناتك الشخصية طوال المدة التي يتطلبها غرض المعالجة ومدد التقادم المنصوص عليها في التشريعات؛ وفي نهاية تلك المدة تُحذَف أو تُتلَف أو تُجعَل مجهولة الهوية. تُحذَف لقطات كاميرات الأمن تلقائياً بعد مدة معقولة (30 يوماً عادةً) بحسب الإمكانات التقنية والإدارية.</p>
<h2>7. أمن البيانات</h2>
<p>نتخذ التدابير التقنية والإدارية المناسبة لمنع المعالجة غير القانونية لبياناتك والوصول غير المصرّح به إليها.</p>
${rightsAr}`,
  },
  kgkk: {
    title: "إشعار المراقبة بالكاميرات والأمن المادي",
    subtitle: "يتم التسجيل المرئي عبر دائرة مغلقة (CCTV) في مكاننا لأغراض الأمن.",
    bodyHtml: `${legalReviewAr}
<h2>1. مسؤول البيانات</h2>${companyAr}
<h2>2. نطاق التسجيل</h2>
<p>توجد كاميرات أمنية عند المدخل والصالة والمناطق المشتركة في مكاننا. تُعالَج عبر هذه الكاميرات <strong>تسجيلات مرئية</strong> للزوار. لا يتم تسجيل الصوت. لا توجد كاميرات في المناطق الخاصة مثل دورات المياه أو غرف تغيير الملابس.</p>
<h2>3. الغرض والأساس القانوني</h2>
<ul>
  <li>ضمان سلامة أرواح وممتلكات الزوار والموظفين والمنشأة؛</li>
  <li>إنشاء دليل في نزاع محتمل أو واقعة قضائية؛</li>
  <li>الحفاظ على النظام داخل المكان.</li>
</ul>
<p>تُعالَج التسجيلات على أساس <strong>المصلحة المشروعة</strong> لمسؤول البيانات، وعند الاقتضاء <strong>الوفاء بالتزام قانوني</strong>.</p>
<h2>4. النقل</h2>
<p>تُشارَك التسجيلات المرئية فقط مع جهات إنفاذ القانون المختصة والمحاكم ومحامينا، وفقط في حالة طلب قانوني أو تحقيق قضائي/إداري. ولا تُشارَك مع أي طرف ثالث آخر.</p>
<h2>5. مدة الاحتفاظ</h2>
<p>تُحفَظ التسجيلات لمدة معقولة (30 يوماً عادةً) بحسب السعة التقنية، ثم تُحذَف تلقائياً بالكتابة فوقها. وقد يُحتفَظ بتسجيل متعلق بواقعة معيّنة بشكل منفصل حتى انتهاء الإجراء المعني.</p>
<h2>6. الإشعار</h2>
<p>تُعرَض لوحات تعريفية بهذا الشأن عند المدخل وفي المناطق التي تغطيها الكاميرات.</p>
${rightsAr}`,
  },
  "aydinlatma-metni": {
    title: "إشعار الخصوصية",
    subtitle: "إشعار بموجب المادة 10 من قانون KVKK بشأن طلبات الحجز والتواصل.",
    bodyHtml: `${legalReviewAr}
<h2>1. مسؤول البيانات</h2>${companyAr}
<h2>2. ما البيانات التي نعالجها؟</h2>
<p>عند إرسال طلب حجز أو تواصل، تُعالَج البيانات التالية:</p>
<ul>
  <li>الاسم؛</li>
  <li>رقم الهاتف و/أو البريد الإلكتروني؛</li>
  <li>تاريخ الحجز ووقته وعدد الضيوف؛</li>
  <li>أي ملاحظات تضيفها إلى طلبك.</li>
</ul>
<h2>3. غرض المعالجة</h2>
<ul>
  <li>تقييم طلب حجزك وتأكيده؛</li>
  <li>التواصل معك بشأن الحجز؛</li>
  <li>إدارة طلباتك وشكاواك.</li>
</ul>
<h2>4. الأساس القانوني</h2>
<p>تُعالَج بياناتك على أساس أنها <strong>ضرورية لإبرام عقد أو تنفيذه</strong> و<strong>المصلحة المشروعة لمسؤول البيانات</strong>. وتُؤخَذ <strong>موافقتك الصريحة</strong> بشكل منفصل لإرسال رسائل إلكترونية تجارية (حملات، إعلانات)، ويمكنك سحب تلك الموافقة في أي وقت.</p>
<h2>5. النقل</h2>
<p>تُنقَل بياناتك، بالقدر اللازم فقط، إلى مزوّدي الخدمات الذين يشغّلون موقعنا وبنية الحجز، وإلى الجهات العامة المخوّلة قانوناً.</p>
<h2>6. مدة الاحتفاظ</h2>
<p>تُحفَظ سجلات الحجز طوال مدد التقادم في التشريعات وتُحذَف في نهايتها.</p>
${rightsAr}`,
  },
  "gizlilik-politikasi": {
    title: "سياسة الخصوصية",
    subtitle: "كيف تُعالَج بياناتك عند استخدام هذا الموقع؟",
    bodyHtml: `${legalReviewAr}
<h2>1. عام</h2>
<p>توضّح سياسة الخصوصية هذه كيفية جمع بياناتك الشخصية واستخدامها وحمايتها عند زيارة موقع (Telif)-Tanıtım-Olsun-Sitesi. بيانات مسؤول البيانات:</p>${companyAr}
<h2>2. المعلومات التي نجمعها</h2>
<ul>
  <li><strong>المعلومات التي تقدّمها:</strong> الاسم والهاتف والبريد الإلكتروني والملاحظات التي تدخلها في نموذج الحجز أو التواصل.</li>
  <li><strong>المعلومات المجمّعة تلقائياً:</strong> عنوان IP ونوع المتصفح والصفحات المُزارة وبيانات الاستخدام عبر ملفات تعريف الارتباط.</li>
</ul>
<h2>3. كيف نستخدم المعلومات</h2>
<ul>
  <li>الرد على طلبات الحجز والتواصل؛</li>
  <li>الحفاظ على عمل الموقع وأمنه؛</li>
  <li>فهم استخدام الموقع وتحسين التجربة؛</li>
  <li>الوفاء بالتزاماتنا القانونية.</li>
</ul>
<h2>4. ملفات تعريف الارتباط</h2>
<p>يستخدم موقعنا ملفات تعريف ارتباط ضرورية واختيارية. راجع <a href="/cerez-politikasi">سياسة ملفات تعريف الارتباط</a> للتفاصيل.</p>
<h2>5. الأطراف الثالثة</h2>
<p>لا تتم مشاركة بياناتك أو بيعها لأطراف ثالثة غير مزوّدي خدمات الاستضافة والبنية التحتية والجهات المخوّلة قانوناً.</p>
<h2>6. أمن البيانات والاحتفاظ بها</h2>
<p>نتخذ التدابير التقنية والإدارية المناسبة لحماية بياناتك. تُحفَظ البيانات طوال المدة التي يتطلبها غرض المعالجة والتشريعات.</p>
<h2>7. التغييرات</h2>
<p>قد تُحدَّث هذه السياسة من حين لآخر. تُنشَر النسخة الحالية دائماً على هذه الصفحة.</p>
${rightsAr}`,
  },
  "cerez-politikasi": {
    title: "سياسة ملفات تعريف الارتباط",
    subtitle: "ملفات تعريف الارتباط المستخدمة في موقعنا وكيفية إدارة تفضيلاتك.",
    bodyHtml: `${legalReviewAr}
<h2>1. ما هو ملف تعريف الارتباط؟</h2>
<p>ملفات تعريف الارتباط هي ملفات نصية صغيرة تُخزَّن في متصفحك عند زيارة موقع ويب. تساعد الموقع على العمل بشكل صحيح وتذكّر تفضيلاتك.</p>
<h2>2. أنواع ملفات تعريف الارتباط التي نستخدمها</h2>
<ul>
  <li><strong>ملفات ضرورية:</strong> لازمة للوظائف الأساسية للموقع وإدارة الجلسة والأمن؛ لا يمكن تعطيلها.</li>
  <li><strong>ملفات التفضيلات:</strong> تتذكّر خيارات مثل اللغة والمظهر.</li>
  <li><strong>ملفات التحليلات:</strong> تساعدنا على فهم كيفية استخدام الزوار للموقع. تعمل هذه الملفات بموافقتك الصريحة فقط.</li>
</ul>
<h2>3. كيف يمكنك إدارة ملفات تعريف الارتباط؟</h2>
<p>يمكنك حذف ملفات تعريف الارتباط أو حظرها من إعدادات متصفحك. إذا حظرت الملفات الضرورية، فقد لا تعمل بعض أجزاء الموقع بشكل صحيح. إعدادات ملفات تعريف الارتباط للمتصفحات الشائعة:</p>
<ul>
  <li><a href="https://support.google.com/chrome/answer/95647">Google Chrome</a></li>
  <li><a href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox">Mozilla Firefox</a></li>
  <li><a href="https://support.apple.com/en-us/guide/safari/sfri11471/mac">Apple Safari</a></li>
  <li><a href="https://support.microsoft.com/en-us/microsoft-edge">Microsoft Edge</a></li>
</ul>
<h2>4. مزيد من المعلومات</h2>
<p>لمزيد من التفاصيل حول معالجة بياناتك الشخصية، راجع <a href="/gizlilik-politikasi">سياسة الخصوصية</a> و<a href="/kvkk">سياسة KVKK</a>.</p>`,
  },
};

// ── Apply ───────────────────────────────────────────────────────────────────
const snap = JSON.parse(readFileSync(FILE, "utf8"));

function setBag(row: Record<string, unknown>, bag: Bag) {
  const clean: Bag = {};
  for (const loc of ["en", "ar"] as const) {
    const v = bag[loc];
    if (v && Object.keys(v).length) clean[loc] = v;
  }
  row.i18n = Object.keys(clean).length ? clean : null;
}

// Hero
setBag(snap.hero[0], {
  en: {
    subtitle: "More than an evening.",
    introEyebrow: "More than an evening",
    introTitle:
      "(Telif)-Tanıtım-Olsun-Sitesi — where flavour, conversation and good times meet in Kuruçeşme.",
    introBody:
      "In the unique atmosphere of the Bosphorus: carefully crafted dishes, fine drinks and a warm lounge experience for every hour of the day. At (Telif)-Tanıtım-Olsun-Sitesi, every gathering becomes a story of its own.",
    reserveTitle: "Your Table in Kuruçeşme Is Waiting",
    reserveBody:
      "Reserve your place at (Telif)-Tanıtım-Olsun-Sitesi for a pleasant evening with loved ones, a special gathering or long conversations. Book now for an unforgettable lounge experience in Kuruçeşme.",
    reserveCtaLabel: "Book a Table",
    menuEyebrow: "From the table",
    menuTitle: "Every Shade of Flavour in Kuruçeşme",
    menuBody:
      "Start the day with a relaxed breakfast, then round off your table with carefully prepared dishes and fine drinks as the day goes on. (Telif)-Tanıtım-Olsun-Sitesi's rich menu brings together flavours and thoughtful presentation for every palate.",
    menuCtaLabel: "View the Menu",
  },
  ar: {
    subtitle: "أكثر من مجرد أمسية.",
    introEyebrow: "أكثر من مجرد أمسية",
    introTitle: "(Telif)-Tanıtım-Olsun-Sitesi — حيث يلتقي المذاق والحديث والأوقات الجميلة في كوروتشيشمه.",
    introBody:
      "في أجواء البوسفور الفريدة: أطباق مُعدّة بعناية، ومشروبات مختارة، وتجربة لاونج دافئة ترافق كل ساعة من اليوم. في (Telif)-Tanıtım-Olsun-Sitesi، يتحوّل كل لقاء إلى حكاية خاصة به.",
    reserveTitle: "طاولتك في كوروتشيشمه بانتظارك",
    reserveBody:
      "احجز مكانك في (Telif)-Tanıtım-Olsun-Sitesi لأمسية ممتعة مع أحبائك، أو لقاء خاص، أو أحاديث طويلة. احجز الآن لتجربة لاونج لا تُنسى في كوروتشيشمه.",
    reserveCtaLabel: "احجز طاولة",
    menuEyebrow: "من المائدة",
    menuTitle: "كل درجات المذاق في كوروتشيشمه",
    menuBody:
      "ابدأ يومك بفطور هادئ، ثم أكمل مائدتك بأطباق مُحضّرة بعناية ومشروبات مختارة مع تقدّم اليوم. تجمع قائمة (Telif)-Tanıtım-Olsun-Sitesi الغنية نكهات وتقديماً مدروساً يناسب كل ذوق.",
    menuCtaLabel: "استعرض القائمة",
  },
});

// Homepage sections (by id)
const sectionT: Record<string, Bag> = {};
const [s1, s2, s3] = snap.homepageSections.map(
  (s: { id: string }) => s.id,
) as string[];
sectionT[s1] = {
  en: {
    title: "A Real, Carefully Crafted Shisha Experience",
    subtitle: "Shisha",
    bodyHtml:
      "With carefully selected aromas and expertly prepared blends, we take shisha to another level. In the sophisticated atmosphere of (Telif)-Tanıtım-Olsun-Sitesi, a quality, enjoyable shisha experience awaits to accompany your long conversations.",
  },
  ar: {
    title: "تجربة أرجيلة حقيقية ومُعدّة بعناية",
    subtitle: "الأرجيلة",
    bodyHtml:
      "بنكهات مختارة بعناية وخلطات مُحضّرة بخبرة، نرتقي بتجربة الأرجيلة إلى مستوى آخر. في أجواء (Telif)-Tanıtım-Olsun-Sitesi الأنيقة، تنتظرك تجربة أرجيلة ممتعة وعالية الجودة ترافق أحاديثك الطويلة.",
  },
};
sectionT[s2] = {
  en: {
    title: "A New Story in Every Sip",
    subtitle: "BAR DRINKS",
    bodyHtml:
      "Drinks that reinterpret the elegance of the classics with original touches, fine cocktails and carefully crafted signature recipes… At the (Telif)-Tanıtım-Olsun-Sitesi bar we serve drinks that follow the rhythm of the day and add a different taste to every gathering.",
  },
  ar: {
    title: "حكاية جديدة في كل رشفة",
    subtitle: "مشروبات البار",
    bodyHtml:
      "مشروبات تعيد تفسير أناقة الكلاسيكيات بلمسات أصيلة، وكوكتيلات مختارة، ووصفات خاصة مُحضّرة بعناية… في بار (Telif)-Tanıtım-Olsun-Sitesi نقدّم مشروبات تواكب إيقاع اليوم وتضيف نكهة مختلفة لكل لقاء.",
  },
};
sectionT[s3] = {
  en: {
    title: "The Thrill of the Match, in the (Telif)-Tanıtım-Olsun-Sitesi Atmosphere",
    subtitle: "Big Matches, Big Excitement",
    bodyHtml:
      "From the Süper Lig to European fixtures, from derbies to big football nights, live the excitement of the season together at (Telif)-Tanıtım-Olsun-Sitesi. With a big screen, a great atmosphere, tasty snacks and cold drinks, don't just watch the match — turn it into an experience.",
  },
  ar: {
    title: "حماس المباراة في أجواء (Telif)-Tanıtım-Olsun-Sitesi",
    subtitle: "مباريات كبيرة، حماس كبير",
    bodyHtml:
      "من الدوري التركي الممتاز إلى مباريات أوروبا، ومن الديربيات إلى ليالي كرة القدم الكبرى، عِش حماس الموسم معاً في (Telif)-Tanıtım-Olsun-Sitesi. مع شاشة كبيرة وأجواء ممتعة ومقبّلات لذيذة ومشروبات باردة، لا تكتفِ بمشاهدة المباراة — حوّلها إلى تجربة.",
  },
};
for (const s of snap.homepageSections) setBag(s, sectionT[s.id] ?? {});

// Homepage values (by id)
const valueT: Record<string, Bag> = {};
const vids = snap.homepageValues.map((v: { id: string }) => v.id) as string[];
const valueData: Bag[] = [
  {
    en: { title: "QUALITY", description: "Chosen in every detail, care on every plate." },
    ar: { title: "الجودة", description: "مختارة في كل تفصيل، وعناية في كل طبق." },
  },
  {
    en: { title: "AESTHETICS", description: "From the space to the plating, a timeless harmony." },
    ar: { title: "الجمالية", description: "من المكان إلى التقديم، انسجام لا يتأثر بالزمن." },
  },
  {
    en: { title: "FLAVOUR", description: "Carefully prepared tastes that leave a mark." },
    ar: { title: "المذاق", description: "نكهات مُحضّرة بعناية تترك أثراً." },
  },
  {
    en: { title: "EXPERIENCE", description: "Beyond flavour — moments to remember." },
    ar: { title: "التجربة", description: "ما هو أبعد من المذاق — لحظات تبقى في الذاكرة." },
  },
];
vids.forEach((id, i) => (valueT[id] = valueData[i] ?? {}));
for (const v of snap.homepageValues) setBag(v, valueT[v.id] ?? {});

// About page
setBag(snap.aboutPage[0], {
  en: { title: "TELIF_TANITIM", subtitle: "ABOUT US" },
  ar: { title: "TELIF_TANITIM", subtitle: "من نحن" },
});

// About sections (by id)
const aids = snap.aboutSections.map((s: { id: string }) => s.id) as string[];
const aboutData: Bag[] = [
  {
    en: {
      title: "Here, everyone lives their own (Telif)-Tanıtım-Olsun-Sitesi moment.",
      bodyHtml:
        "Our approach brings gastronomy together with social life; it is completed with thoughtful presentation, fine drinks, special-blend shisha options and comfortable social spaces. (Telif)-Tanıtım-Olsun-Sitesi's concept is built exactly on this sense of wholeness.",
    },
    ar: {
      title: "هنا، يعيش كل شخص لحظته الخاصة في (Telif)-Tanıtım-Olsun-Sitesi.",
      bodyHtml:
        "يجمع نهجنا فنّ الطهي بالحياة الاجتماعية؛ ويكتمل بتقديم مدروس، ومشروبات مختارة، وخيارات أرجيلة بخلطات خاصة، ومساحات اجتماعية مريحة. مفهوم (Telif)-Tanıtım-Olsun-Sitesi مبني تماماً على هذا الشعور بالتكامل.",
    },
  },
  {
    en: {
      title: "A New Meeting Point in Kuruçeşme",
      bodyHtml:
        "Bringing the energy of the Bosphorus together with the distinctive atmosphere of Kuruçeşme, (Telif)-Tanıtım-Olsun-Sitesi accompanies the different moments of the day, from the first coffee of the morning to the long conversations of the night.\r\n\r\nHere the aim is not just to have a good time;\r\n\r\nit is to collect good memories.\r\n\r\nBecause some evenings are not just an evening.\r\nAnd some tables are not just a table.\r\n\r\n(Telif)-Tanıtım-Olsun-Sitesi is here to be a beautiful part of your story.",
    },
    ar: {
      title: "نقطة لقاء جديدة في كوروتشيشمه",
      bodyHtml:
        "يجمع (Telif)-Tanıtım-Olsun-Sitesi طاقة البوسفور مع الأجواء المميزة لكوروتشيشمه، ويرافق لحظات اليوم المختلفة، من قهوة الصباح الأولى إلى أحاديث الليل الطويلة.\r\n\r\nالهدف هنا ليس قضاء وقت ممتع فحسب؛\r\n\r\nبل جمع ذكريات جميلة.\r\n\r\nلأن بعض الأمسيات ليست مجرد أمسية.\r\nوبعض الطاولات ليست مجرد طاولة.\r\n\r\n(Telif)-Tanıtım-Olsun-Sitesi هنا ليكون جزءاً جميلاً من حكايتك.",
    },
  },
];
aids.forEach((id, i) => setBag(
  snap.aboutSections.find((s: { id: string }) => s.id === id),
  aboutData[i] ?? {},
));

// Reservation settings
setBag(snap.reservationSettings[0], {
  en: { title: "Book a Table" },
  ar: { title: "احجز طاولة" },
});

// Site settings
setBag(snap.siteSettings[0], {
  en: {
    seoDescription:
      "(Telif)-Tanıtım-Olsun-Sitesi — a warm, cinematic evening in Kuruçeşme. Book your table.",
  },
  ar: {
    seoDescription: "(Telif)-Tanıtım-Olsun-Sitesi — أمسية دافئة وسينمائية في كوروتشيشمه. احجز طاولتك.",
  },
});

// CTAs (by key)
const ctaLabels: Record<string, Bag> = {
  hero_primary: { en: { label: "Book a Table" }, ar: { label: "احجز طاولة" } },
  home_reservation_band: { en: { label: "Book a Table" }, ar: { label: "احجز طاولة" } },
  about_primary: { en: { label: "Book a Table" }, ar: { label: "احجز طاولة" } },
  home_menu_preview: { en: { label: "View the Menu" }, ar: { label: "استعرض القائمة" } },
  hero_secondary: { en: { label: "Menu" }, ar: { label: "القائمة" } },
};
for (const c of snap.ctas) setBag(c, ctaLabels[c.key] ?? {});

// Phone label
for (const p of snap.phoneNumbers) {
  if ((p.label ?? "").toLowerCase() === "rezervasyon")
    setBag(p, { en: { label: "Reservations" }, ar: { label: "الحجوزات" } });
}

// Opening-hour day names
const DAYS: Record<number, Bag> = {
  0: { en: { label: "Sunday" }, ar: { label: "الأحد" } },
  1: { en: { label: "Monday" }, ar: { label: "الاثنين" } },
  2: { en: { label: "Tuesday" }, ar: { label: "الثلاثاء" } },
  3: { en: { label: "Wednesday" }, ar: { label: "الأربعاء" } },
  4: { en: { label: "Thursday" }, ar: { label: "الخميس" } },
  5: { en: { label: "Friday" }, ar: { label: "الجمعة" } },
  6: { en: { label: "Saturday" }, ar: { label: "السبت" } },
};
for (const h of snap.openingHours) setBag(h, DAYS[h.dayOfWeek] ?? {});

// Legal pages (by slug)
for (const p of snap.legalPages) {
  setBag(p, { en: legalEn[p.slug], ar: legalAr[p.slug] });
}

writeFileSync(FILE, JSON.stringify(snap, null, 2) + "\n");
console.log("i18n applied to snapshot.json");
for (const t of [
  "hero",
  "homepageSections",
  "homepageValues",
  "aboutPage",
  "aboutSections",
  "reservationSettings",
  "siteSettings",
  "ctas",
  "phoneNumbers",
  "openingHours",
  "legalPages",
]) {
  const rows = snap[t] as { i18n?: unknown }[];
  const n = rows.filter((r) => r.i18n).length;
  console.log(`  ${t}: ${n}/${rows.length} translated`);
}
