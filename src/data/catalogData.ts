import type { CompanyPortfolioOverview, FeedItem, LowaraCatalogItem } from '../types/feed';

export const LOWARA_HERO_IMG = '/src/assets/images/lowara_smart_pump_1798586085871.jpg';
export const WEG_HERO_IMG = '/src/assets/images/weg_electric_motor_1798586086530.jpg';
export const WEG_VFD_IMG = '/src/assets/images/weg_vfd_drive_1798586087010.jpg';

export const INITIAL_FEED_ITEMS: FeedItem[] = [
  // ============ LOWARA (Xylem) — FULL 2026 ARCHIVE ============
  {
    id: 'lowara_news_vanderende_2026',
    brand: 'lowara',
    kind: 'news',
    titleAr: 'تعيين مجموعة Van der Ende موزعاً رئيسياً لـ Lowara في دول البنلوكس',
    titleEn: 'Van der Ende Group becomes Master Distributor for Lowara in the Benelux (Dec 2026)',
    excerptAr:
      'أعلنت شبكة توزيع Lowara في ديسمبر 2026 عن تعيين مجموعة Van der Ende موزعاً رئيسياً (Master Distributor) في هولندا وبلجيكا ولوكسمبورغ لتعزيز سرعة توفر مضخات لوارا وقطع الغيار وخدمات الدعم الفني للقطاع الزراعي والصناعي والمباني.',
    excerptEn:
      'In December 2026, Van der Ende Group became Master Distributor for Lowara in the Benelux region, expanding stock availability, hydraulic engineering support, and rapid delivery across horticulture, building services, and industry.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-12-21T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_prod_multipack_2026',
    brand: 'lowara',
    kind: 'product',
    titleAr: 'إطلاق عبوات قطع الغيار المتعددة Lowara Spare Parts Multipack',
    titleEn: 'Lowara Spare Parts Multipack now available to order (Nov 2026)',
    keySpecsAr: 'قطع غيار أصلية مجمعة · تقليل تكلفة الشحن · جاهزية أسرع لورش الصيانة والموزعين',
    excerptAr:
      'طرحت Xylem حزم Spare Parts Multipack لقطع غيار مضخات لوارا الأكثر طلباً (مثل الميكانيكال سيل والمانعات والجوانات)، ما يتيح للموزعين وورش الصيانة في اليمن طلب كميات مجمعة بسعر وتغليف أفضل وتقليل زمن توقف المضخات.',
    excerptEn:
      'Xylem introduced Lowara Spare Parts Multipack bundles in November 2026, enabling distributors and maintenance workshops to stock fast-moving genuine wear parts more economically and speed up field servicing.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-11-14T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_news_acq_2026',
    brand: 'lowara',
    kind: 'news',
    titleAr: 'شركة Xylem (المالكة لـ Lowara) تُتم الاستحواذ على Cornell Pump وRoper Pump بقيمة 1.46 مليار دولار',
    titleEn: 'Xylem completes $1.46B acquisition of Cornell Pump and Roper Pump (Nov 2026)',
    excerptAr:
      'أعلنت شركة Xylem في نوفمبر 2026 إتمام صفقة الاستحواذ الاستراتيجية (التي أُعلن عنها في أغسطس 2026 بقيمة 1.46 مليار دولار) على شركتي Cornell Pump وRoper Pump. تضيف الصفقة قدرات ضخمة في المضخات الطاردة المركزية للخدمة الشاقة والمضخات الصناعية للسوائل اللزجة والزراعة ومحطات الصرف والإنشاءات، ما يوسّع خيارات المجموعة الأم لـ Lowara في مشاريع البنية التحتية والمصانع الكبرى.',
    excerptEn:
      'In November 2026, Xylem officially completed its $1.46 billion strategic acquisition of Cornell Pump and Roper Pump (announced August 2026). The addition expands Xylem’s industrial, mining, and agricultural pumping portfolio in heavy-duty centrifugal and positive displacement applications.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-11-09T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_news_q3_2026',
    brand: 'lowara',
    kind: 'news',
    titleAr: 'نتائج Xylem للربع الثالث 2026 وإجراءات استراتيجية لتسريع النمو والخدمات الرقمية',
    titleEn: 'Xylem Reports Third Quarter 2026 Results and Announces Strategic Actions to Accelerate Growth',
    excerptAr:
      'كشفت Xylem في أكتوبر 2026 عن نتائج الربع الثالث القوية مع خطوات استراتيجية لزيادة الاستثمار في كفاءة الطاقة والمضخات الذكية وسلاسل الإمداد للموزعين حول العالم وتقليص فترات التسليم.',
    excerptEn:
      'On 27 October 2026, Xylem reported Q3 2026 results alongside strategic actions aimed at accelerating growth, streamlining manufacturing supply chains, and expanding smart water and pumping availability.',
    sourceUrl: 'https://www.xylem.com/en-uk/',
    publishedAt: '2026-10-27T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_expo_weftec_2026',
    brand: 'lowara',
    kind: 'exhibition',
    titleAr: 'مشاركة Xylem في معرض WEFTEC 2026 العالمي لتقنيات المياه والصرف',
    titleEn: 'Xylem Showcase & Water Treatment Discussions at WEFTEC 2026',
    exhibitionLocation: 'معرض WEFTEC 2026 · خريف 2026',
    exhibitionShowcaseAr:
      'عرضت أحدث أنظمة معالجة المياه والمضخات الموفرة للطاقة ومنصات المراقبة والتحليل الذكي لتقليل الفاقد وتكاليف التشغيل في محطات المياه والصرف الصحي.',
    exhibitionShowcaseEn:
      'Xylem experts presented next-generation water and wastewater treatment systems, high-efficiency pumping solutions, and digital network monitoring at WEFTEC 2026.',
    excerptAr:
      'من أكبر معارض قطاع المياه العالمي؛ استعرضت فيه Xylem خبراتها في دمج المضخات الذكية مع أنظمة المعالجة والمراقبة الرقمية لرفع موثوقية شبكات المدن والمحطات الصناعية.',
    excerptEn:
      'At WEFTEC 2026, Xylem showcased integrated pumping, treatment, and analytical solutions designed to reduce lifecycle energy draw and improve resilience in municipal and industrial water facilities.',
    sourceUrl: 'https://www.xylem.com/en-uk/',
    publishedAt: '2026-10-05T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_prod_hydrovarx',
    brand: 'lowara',
    kind: 'product',
    titleAr: 'منظومة Lowara Smart Pump وقيادة hydrovar X و hydrovar X+ (IE5 · 50 Hz)',
    titleEn: 'Lowara Smart Pump Range with hydrovar X & hydrovar X+ Smart Controller (IE5, 50 Hz)',
    keySpecsAr: '50 Hz IEC · قدرة 3–22 kW (مع وحدة X+ IP66 لأكثر من 22 kW) · محرك IE5 بدون مغناطيس نادر · تطبيق Genie',
    excerptAr:
      'محرك ومغير سرعة مدمج يركّب مباشرة على مضخات e-SV وe-NSC وe-HM وGHV لضبط الضغط تلقائياً وتقليل سحب الكهرباء. يتميز بمحرك متزامن بدون معادن نادرة (Rare-Earth-Free) بكفاءة IE5 الفائقة، مع إضافة وحدة hydrovar X+ IP66 للتطبيقات الأكبر من 22 كيلوواط وإعداد سريع عبر تطبيق Genie.',
    excerptEn:
      'Lowara smart pump range combines ultra-premium IE5 rare-earth-free assisted-reluctance synchronous motors (IEC 50 Hz 400 V) with hydrovar X variable speed drives (3–22 kW) and the scalable IP66 hydrovar X+ Smart Controller for systems above 22 kW, featuring guided Genie app commissioning.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-09-10T10:00:00.000Z',
    year: 2026,
    imageUrl: LOWARA_HERO_IMG,
  },
  {
    id: 'lowara_prod_submersible_z6_z8',
    brand: 'lowara',
    kind: 'product',
    titleAr: 'مجموعة الآبار الغاطسة Lowara Z6 وZ8 وZ10/Z12 ومحركات L6W وL8W (50 Hz)',
    titleEn: 'Lowara Borehole Series: Z6 (6"), Z8 (8") & Z10–Z12 with L6W / L8W Motors (50 Hz)',
    keySpecsAr: '50 Hz · Z6 (6 هنش): حتى 78 م³/س و700 م · Z8 (8 هنش): حتى 180 م³/س و550 م · محركات L6W (4–37 kW) وL8W (30–93 kW)',
    excerptAr:
      'حل متكامل للآبار العميقة والزراعة ومشاريع المياه الحكومية في اليمن. تصنع مضخات Z6 وZ8 وZ10/Z12 من الستانلس ستيل AISI 304/316 أو الدوبلكس (ZR8) لمقاومة التآكل والرمل، وتُربط مباشرة بمحركات لوارا الغاطسة المبردة بالماء والقابلة لإعادة اللف L6W وL8W وL10W/L12W بحماية IP68.',
    excerptEn:
      'Lowara borehole pump series (e-GS 4", Z6 6", Z8/ZR8 8", Z10/Z12 10"–12") paired with rewindable water-filled L6W (4–37 kW), L8W (30–93 kW), and L10W/L12W 50 Hz submersible motors delivers robust efficiency for deep municipal, agricultural, and industrial wells.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-08-20T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_expo_ifat_india_2026',
    brand: 'lowara',
    kind: 'exhibition',
    titleAr: 'مشاركة Xylem في معرض IFAT India 2026 لقطاع المياه والبيئة',
    titleEn: 'Xylem Water & Pumping Solutions at IFAT India 2026',
    exhibitionLocation: 'مومباي، الهند · أغسطس 2026',
    exhibitionShowcaseAr:
      'استعرضت حلول الضخ الذكية الموفرة للطاقة وتقنيات معالجة المياه وإعادة التدوير للمدن والمصانع والمزارع في الأسواق الآسيوية والنامية.',
    exhibitionShowcaseEn:
      'Presented Xylem smart pumping, water reuse, and energy-saving municipal/industrial technologies at IFAT India 2026.',
    excerptAr:
      'مشاركة إقليمية ركزت على التحديات المماثلة لسوق المنطقة واليمن: شح المياه، ارتفاع تكلفة الطاقة، والحاجة إلى مضخات موثوقة قليلة الأعطال وسهلة الصيانة.',
    excerptEn:
      'IFAT India 2026 spotlighted Xylem technologies addressing water scarcity, lower power draw per cubic meter, and durable pumping infrastructure for developing markets.',
    sourceUrl: 'https://www.xylem.com/en-uk/',
    publishedAt: '2026-08-03T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_news_trends_2026',
    brand: 'lowara',
    kind: 'news',
    titleAr: 'تقرير Xylem لاتجاهات تكنولوجيا المياه لعام 2026',
    titleEn: 'Water Technology Trends 2026 — Xylem Report',
    excerptAr:
      'يلخص تقرير Xylem السنوي أبرز تحولات 2026 في قطاع المياه: الانتقال إلى المحركات عالية الكفاءة IE5 مع مغيرات السرعة، استخدام المراقبة عن بُعد لكشف التسربات والأعطال المبكرة، وإعادة استخدام المياه الصناعية لتقليل التكاليف.',
    excerptEn:
      'Xylem published its 2026 Water Technology Trends report detailing the global shift toward IE5 variable-speed pumping, digital leak detection, predictive maintenance, and industrial water reuse.',
    sourceUrl: 'https://www.xylem.com/en-uk/',
    publishedAt: '2026-06-18T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_prod_esv_ensc',
    brand: 'lowara',
    kind: 'product',
    titleAr: 'تحديثات سلسلتي مضخات Lowara e-SV وe-NSC وتكامل Xylect (50 Hz IEC)',
    titleEn: 'Lowara e-SV Multistage & e-NSC End-Suction Pump Lines (50 Hz)',
    keySpecsAr: '50 Hz · e-SV: رفع حتى 330 م وتدفق حتى 160 م³/س · e-NSC: تدفق حتى 1,800 م³/س · ستانلس 304/316 أو زهر',
    excerptAr:
      'مضخات رفع ضغط وتكييف وتناضح عكسي مصممة لسهولة الصيانة وتبديل الميكانيكال سيل دون فك المحرك، مع توفر قطع الغيار وتكامل كامل بأداة الاختيار الرسمية Xylect لاستخراج المنحنيات الهيدروليكية وملفات المواصفات الفنية PDF بنظام 50 هرتز.',
    excerptEn:
      'Core Lowara e-SV vertical multistage stainless steel pumps and e-NSC cast-iron/stainless end-suction centrifugal pumps (EN 733) support 50 Hz building pressure boosting, HVAC, RO plants, and industrial circulation with easy seal replacement and full Xylect selection support.',
    sourceUrl: 'https://www.xylect.com',
    publishedAt: '2026-06-15T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_expo_ifat_2026',
    brand: 'lowara',
    kind: 'exhibition',
    titleAr: 'مشاركة Lowara / Xylem في معرض IFAT 2026 في ميونخ',
    titleEn: 'Xylem & Lowara Showcase at IFAT 2026 Munich — Hall B1',
    exhibitionLocation: 'ميونخ، ألمانيا · 4–7 مايو 2026 (القاعة B1، جناح 150 و151)',
    exhibitionShowcaseAr:
      'عرضت حلول Lowara الرقمية لتحسين كفاءة ضخ مياه الشرب وتبسيط الربط الذكي وتقليل استهلاك الكهرباء، إضافة إلى منظومة Xylem Vue لإدارة شبكات المياه والصرف والمضخات الغاطسة الموفرة للطاقة.',
    exhibitionShowcaseEn:
      'Showcased Lowara digital solutions for simplifying connectivity, maximizing sustainability, and optimizing drinking water supply performance alongside Xylem Vue.',
    excerptAr:
      'ركز جناح Xylem وLowara في أكبر معرض عالمي لتقنيات المياه على تحويل المضخات التقليدية إلى أنظمة ذكية تقلل الفاقد وتكلفة الكهرباء. استعرض الفريق الهندسي تطبيقات رفع الضغط للمباني ومحطات المياه، وربط المضخات بمنظومات المراقبة عن بُعد لاكتشاف الأعطال المبكرة.',
    excerptEn:
      'At IFAT 2026 in Munich (Hall B1, Stands 150 & 151), Xylem highlighted Lowara smart pumping and digital water solutions designed to move, treat, analyze, and optimize drinking water and wastewater systems.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-05-07T10:00:00.000Z',
    year: 2026,
    imageUrl: LOWARA_HERO_IMG,
  },
  {
    id: 'lowara_expo_mce_2026',
    brand: 'lowara',
    kind: 'exhibition',
    titleAr: 'حضور حلول Lowara الذكية في معرض MCE 2026 بميلانو',
    titleEn: 'Lowara Smart Pumps & IE5 Systems at MCE 2026 Milan',
    exhibitionLocation: 'ميلانو، إيطاليا · 24–27 مارس 2026',
    exhibitionShowcaseAr:
      'تركز العرض على تقنيات التكييف والمباني الموفرة للطاقة: مضخات ذكية بمحركات IE5 فائقة الكفاءة مع قيادة hydrovar X المدمجة ومضخات تدوير ecocirc المطورة.',
    exhibitionShowcaseEn:
      'Highlighted energy efficiency, decarbonization, and smart HVAC integration featuring IE5 motors and hydrovar X variable speed drives.',
    excerptAr:
      'منصة عرض دولية مهمة لمقاولي المباني والفنادق والمستشفيات للتعرف على الجيل الجديد من مضخات التبريد ورفع الضغط بنظام 50 هرتز IEC وكيف يخفض نظام hydrovar X استهلاك الكهرباء تلقائياً.',
    excerptEn:
      'Mostra Convegno Expocomfort (MCE 2026) spotlighted smart pumping, IE5 motors, and hydrovar X controllers built to cut lifecycle energy consumption in commercial buildings on 50 Hz European grids.',
    sourceUrl: 'https://www.xylem.com/en-uk/brand/lowara/',
    publishedAt: '2026-03-27T10:00:00.000Z',
    year: 2026,
  },

  // ============ WEG — FULL 2026 ARCHIVE (verified from wegpress.net) ============
  {
    id: 'weg_news_aemt_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG تفوز بجائزة أفضل مورّد لعام 2026 في جوائز AEMT',
    titleEn: 'WEG named Supplier of the Year at AEMT awards',
    excerptAr:
      'فازت WEG بجائزة "أفضل مورّد لعام 2026" خلال حفل جوائز جمعية الأعمال الكهربائية والميكانيكية البريطانية (AEMT) في مدينة كوفنتري يوم 19 نوفمبر 2026، متفوقة على 6 شركات منافسة بفضل توفر مخزون يتجاوز 10 مليون جنيه إسترليني في بريطانيا و100 مليون في أوروبا وسرعة الدعم الفني للموزعين.',
    excerptEn:
      'WEG UK has been named Supplier of the Year at the 2026 Association of Electrical and Mechanical Trades (AEMT) Awards held in Coventry on 19 November, recognized for stock availability, reliability, and distributor support.',
    sourceUrl: 'https://wegpress.net/2026/12/03/weg-named-supplier-of-the-year-at-aemt-awards/',
    publishedAt: '2026-12-03T10:00:43.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_adipec_presspack_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'ملف الصحافة الكامل لمشاركة WEG في معرض ADIPEC 2026 بأبوظبي',
    titleEn: 'ADIPEC 2026 Press Pack',
    exhibitionLocation: 'أبوظبي، الإمارات · نوفمبر 2026 (القاعة 11، جناح 11420)',
    exhibitionShowcaseAr:
      'ملف شامل لكل ما عرضته WEG للشرق الأوسط: محركات W22 Prime الجديدة، مغيرات السرعة الصناعية، الدهانات الصناعية الواقية، والحلول الرقمية لمراقبة المحركات.',
    exhibitionShowcaseEn:
      'Full press pack detailing WEG solutions exhibited in Hall 11 Stand #11420 at ADIPEC 2026 Abu Dhabi, covering W22 Prime motors, drives, digital monitoring, and protective coatings.',
    excerptAr:
      'تغطية موثقة لمنتجات WEG الموجهة خصيصاً لأسواق الشرق الأوسط في درجات الحرارة المرتفعة وقطاعات الطاقة والنفط والمياه والصناعة.',
    excerptEn:
      'Comprehensive press pack covering WEG’s Middle East oil, gas, water, and energy transition showcase at ADIPEC 2026 in Abu Dhabi.',
    sourceUrl: 'https://wegpress.net/2026/10/22/adipec-2026-press-pack/',
    publishedAt: '2026-10-22T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_adipec_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تكشف عن محرك W22 Prime للشرق الأوسط في معرض ADIPEC 2026',
    titleEn: 'WEG to unveil W22 Prime to Middle East market at ADIPEC 2026',
    exhibitionLocation: 'أبوظبي، الإمارات · أكتوبر 2026',
    exhibitionShowcaseAr:
      'قدّمت WEG لأول مرة في الشرق الأوسط سلسلة المحركات عالية الكفاءة W22 Prime المصممة للأجواء الحارة وقطاعات الطاقة والنفط والمياه.',
    exhibitionShowcaseEn:
      'Unveiled the W22 Prime electric motor series for the Middle East market, focusing on lower operating temperatures, energy savings, and harsh-duty reliability.',
    excerptAr:
      'إطلاق إقليمي مهم يستهدف المشاريع الصناعية ومحطات الضخ التي تعمل ساعات طويلة في درجات حرارة مرتفعة. يتميز محرك W22 Prime بتقليل خسائر الحرارة ورفع العمر الافتراضي للرولمانات والعزل في بيئات الشرق الأوسط واليمن.',
    excerptEn:
      'WEG unveiled the W22 Prime motor family to Middle East customers at ADIPEC 2026 in Abu Dhabi, highlighting superior energy efficiency, reduced internal operating temperatures, and high durability in extreme ambient temperatures.',
    sourceUrl: 'https://wegpress.net/2026/10/15/weg-to-unveil-w22-prime-to-middle-east-market-at-adipec-2026/',
    publishedAt: '2026-10-15T10:58:58.000Z',
    year: 2026,
    imageUrl: WEG_HERO_IMG,
  },
  {
    id: 'weg_expo_energia_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'عرض تقنيات الطاقة BESS ومحركات W51 HD وW80 AXgen في معرض Energia فنلندا',
    titleEn: "WEG showcases technologies for Finland's evolving energy landscape",
    exhibitionLocation: 'معرض Energia · فنلندا · أكتوبر 2026',
    exhibitionShowcaseAr:
      'استعرضت أنظمة تخزين الطاقة بالبطاريات BESS ومحركات الخدمة الشاقة W51 HD والمحرك المدمج W80 AXgen الموفر للمساحة والوزن.',
    exhibitionShowcaseEn:
      'Showcased BESS battery energy storage systems, W51 HD heavy-duty motors, and the compact axial-flux W80 AXgen motor for modern power and industrial plants.',
    excerptAr:
      'يبرز توجه WEG نحو دمج المحركات الصناعية المدمجة مع حلول تخزين الكهرباء بالبطاريات BESS لتحقيق استقرار الشبكات وتقليل الاعتماد على الديزل.',
    excerptEn:
      'WEG showcased BESS energy storage, W51 HD heavy-duty motors, and W80 AXgen axial-flux compact motors targeting modern industrial energy networks.',
    sourceUrl: 'https://wegpress.net/2026/10/12/weg-showcases-technologies-for-finlands-evolving-energy-landscape/',
    publishedAt: '2026-10-12T12:39:28.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_wetex_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'مشاركة WEG في معرض WETEX 2026 للمياه والطاقة والبيئة بدبي',
    titleEn: "WEG'S WETEX Press Pack 2026",
    exhibitionLocation: 'دبي، الإمارات · أكتوبر 2026',
    exhibitionShowcaseAr:
      'عرضت أنظمة الضخ بالطاقة الشمسية، شواحن السيارات الكهربائية، المحركات عالية الكفاءة، ومغيرات السرعة CFW500 بميزة Pump Genius وأجهزة البدء الناعم SSW900.',
    exhibitionShowcaseEn:
      'Showcased solar pumping systems, EV charging infrastructure, digital asset monitoring, energy-efficient IEC motors, CFW500 drives with Pump Genius, and SSW900 soft-starters.',
    excerptAr:
      'حزمة متكاملة لمشاريع المياه والطاقة المتجددة بالمنطقة، تتناسب مباشرة مع مشاريع الآبار الشمسية وتحلية المياه في الجمهورية اليمنية.',
    excerptEn:
      'WEG released its WETEX 2026 press pack highlighting motor, drive, solar pumping, and energy transition solutions presented for Middle East utilities.',
    sourceUrl: 'https://wegpress.net/2026/10/08/wegs-wetex-press-pack-2026/',
    publishedAt: '2026-10-08T15:09:28.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_lift_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'مشاركة WEG في معرض المصاعد Nordic Lift Expo بعرض ADL500',
    titleEn: 'WEG brings lift drive and control expertise to Nordic Lift Expo',
    exhibitionLocation: 'Nordic Lift Expo · أكتوبر 2026',
    exhibitionShowcaseAr:
      'قدّمت مغيرات السرعة وأنظمة التحكم المخصصة للمصاعد ADL500 لتشغيل ناعم وتقليل استهلاك الكهرباء وحماية المحركات.',
    exhibitionShowcaseEn:
      'Demonstrated ADL500 lift drives and motion control packages engineered for smooth starts, safety compliance, and reduced energy usage.',
    excerptAr:
      'توسيع حضور WEG في المباني التجارية والفنادق والأبراج السكنية عبر مغير ADL500 المخصص للإقلاع والتوقف السلس وتقليل الصيانة.',
    excerptEn:
      'WEG exhibited its ADL500 lift drive and control solutions tailored for residential and commercial elevator modernization.',
    sourceUrl: 'https://wegpress.net/2026/10/05/weg-brings-lift-drive-and-control-expertise-to-nordic-lift-expo/',
    publishedAt: '2026-10-05T07:46:00.000Z',
    year: 2026,
    imageUrl: WEG_VFD_IMG,
  },
  {
    id: 'weg_expo_pcic_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تستعرض تقنيات مغيرات الجهد المتوسط الأكثر أماناً في PCIC Middle East',
    titleEn: 'WEG to highlight safer medium-voltage drive technology at PCIC Middle East',
    exhibitionLocation: 'PCIC Middle East · سبتمبر 2026',
    exhibitionShowcaseAr:
      'ركزت على تقنيات مغيرات السرعة للجهد المتوسط (MV Drives) المصممة لرفع الأمان والموثوقية في منشآت النفط والغاز والمياه الكبرى.',
    exhibitionShowcaseEn:
      'Highlighted safer medium-voltage variable speed drive technology engineered for mission-critical Middle East petroleum, chemical, and pumping plants.',
    excerptAr:
      'حضور فني بارز أمام مهندسي المشاريع الكبرى في الشرق الأوسط يؤكد قدرة WEG على تغطية القدرات المتوسطة والعالية بأمان تشغيل أعلى.',
    excerptEn:
      'WEG presented advanced safety and reliability architectures in medium-voltage drive engineering at PCIC Middle East 2026.',
    sourceUrl: 'https://wegpress.net/2026/09/29/weg-to-highlight-safer-medium-voltage-drive-technology-at-pcic-middle-east/',
    publishedAt: '2026-09-29T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_machinebuilding_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'مشاركة WEG UK في معرضي MachineBuilding و FoodManufacturing Live 2026',
    titleEn: 'WEG UK to exhibit at MachineBuilding and FoodManufacturing Live',
    exhibitionLocation: 'المملكة المتحدة · سبتمبر 2026',
    exhibitionShowcaseAr:
      'عرضت حلول الأتمتة والمحركات وعلب التروس والمغيرات المخصصة لخطوط الإنتاج ومصانع الأغذية والمشروبات.',
    exhibitionShowcaseEn:
      'Exhibited integrated motors, gearboxes, and drives tailored for industrial machinery and food & beverage processing plants.',
    excerptAr:
      'حلول عملية للمصانع الغذائية ومصانع التعبئة والمياه المعدنية التي تعتمد على سرعة التحكم وسهولة التنظيف والكفاءة الكهربائية.',
    excerptEn:
      'WEG UK showcased high-efficiency drive and motor packages engineered for packaging lines, food production, and industrial OEM builders.',
    sourceUrl: 'https://wegpress.net/2026/09/15/weg-uk-to-exhibit-at-machinebuilding-and-foodmanufacturing-live/',
    publishedAt: '2026-09-15T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_cement_monitoring_2026',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: المراقبة الرقمية من WEG ترفع موثوقية المحركات داخل مصنع إسمنت',
    titleEn: 'Digital monitoring enhances motor reliability at cement facility',
    excerptAr:
      'دراسة حالة توضح كيف ساهمت أجهزة الاستشعار والمراقبة الرقمية من WEG في الكشف المبكر عن الاهتزازات وارتفاع الحرارة داخل محركات مصنع إسمنت، ما منع التوقف المفاجئ وخفّض تكاليف الصيانة في بيئات الغبار والحرارة الشديدة.',
    excerptEn:
      'Case study demonstrating how WEG digital condition monitoring reduced unplanned downtime and boosted electric motor reliability in a harsh-duty cement plant.',
    sourceUrl: 'https://wegpress.net/2026/09/03/digital-monitoring-enhances-motor-reliability-at-cement-facility/',
    publishedAt: '2026-09-03T11:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_prod_ie5_2026',
    brand: 'weg',
    kind: 'product',
    titleAr: 'معيار الكفاءة الجديد IE5 وتحديثات المحركات ومغيرات CFW500 (50 Hz)',
    titleEn: 'New IE5 standard raises the bar for industrial energy efficiency',
    keySpecsAr: '50 Hz IEC · كفاءة IE5 · محركات W22 Prime / W23 Sync+ · مغيرات CFW500 والبدء الناعم SSW900',
    excerptAr:
      'تحليل فني لتطبيق معيار الكفاءة العالمي IE5 الأعلى توفيراً للكهرباء. يوضح كيف يقلل دمج محركات WEG عالية الكفاءة مع مغيرات السرعة CFW500 من خسائر الطاقة الحرارية ويخفض تكلفة التشغيل في المحطات التي تعمل 12 إلى 24 ساعة يومياً.',
    excerptEn:
      'Analysis of the new IE5 efficiency standard and how WEG synchronous and high-efficiency 50 Hz IEC motors paired with CFW500 drives reduce operating energy costs and thermal losses in continuous-duty plants.',
    sourceUrl: 'https://wegpress.net/2026/09/03/new-ie5-standard-raises-the-bar-for-industrial-energy-efficiency/',
    publishedAt: '2026-09-03T09:20:19.000Z',
    year: 2026,
    imageUrl: WEG_VFD_IMG,
  },
  {
    id: 'weg_expo_mee_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'ملف WEG لمعرض طاقة الشرق الأوسط Middle East Energy 2026',
    titleEn: "WEG'S MIDDLE EAST ENERGY PRESS PACK 2026",
    exhibitionLocation: 'دبي، الإمارات · أغسطس 2026',
    exhibitionShowcaseAr:
      'تشكيلة معدات الطاقة وتوليد الكهرباء والمحركات الصناعية والمغيرات وحلول استقرار الشبكات الموجهة لمنطقة الشرق الأوسط.',
    exhibitionShowcaseEn:
      'Press pack covering WEG power generation, transformers, industrial motors, drives, and grid stability solutions for the Middle East.',
    excerptAr:
      'مرجع مهم لموزعي المنطقة يغطي حلول WEG لمحطات الكهرباء والمولدات والمشاريع الصناعية الكبرى في الخليج واليمن.',
    excerptEn:
      'Middle East Energy 2026 highlights showcasing WEG’s end-to-end portfolio spanning power generation, transmission, automation, and efficiency.',
    sourceUrl: 'https://wegpress.net/2026/08/28/wegs-middle-east-energy-press-pack-2026/',
    publishedAt: '2026-08-28T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_prod_ie4_modernise_2026',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: محركات WEG IE4 تساعد مصانع الإنتاج على تحديث معداتها وخفض الكهرباء',
    titleEn: 'WEG IE4 motor technology helps rubber manufacturer modernise critical production equipment',
    keySpecsAr: '50 Hz IEC · كفاءة IE4 · توفير ملموس في فاتورة الكهرباء · بديل مباشر للمحركات القديمة',
    excerptAr:
      'تجربة عملية توضح جدوى استبدال المحركات القديمة بمحركات WEG IE4 عالية الكفاءة لتحقيق استقرار التشغيل واسترداد تكلفة التحديث من وفر الكهرباء.',
    excerptEn:
      'Application report showing how upgrading legacy industrial motors to WEG IE4 technology improves uptime and delivers significant electricity savings.',
    sourceUrl: 'https://wegpress.net/2026/08/18/weg-ie4-motor-technology-helps-rubber-manufacturer-modernise-critical-production-equipment/',
    publishedAt: '2026-08-18T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_ons_norway_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'مشاركة WEG في معرض ONS Norway 2026 للمحركات والمغيرات وعلب التروس',
    titleEn: 'WEG to showcase motors, drives and gearboxes at ONS Norway 2026',
    exhibitionLocation: 'ستافانغر، النرويج · يوليو 2026',
    exhibitionShowcaseAr:
      'قدّمت حلولاً متكاملة تجمع المحركات الكهربائية ومغيرات السرعة وعلب التروس (Gearboxes) لقطاع الطاقة البحرية والصناعات الثقيلة.',
    exhibitionShowcaseEn:
      'Presented integrated motor, variable speed drive, and industrial gearbox packages for demanding energy and offshore environments.',
    excerptAr:
      'يبرز قدرة WEG على تقديم منظومة نقل حركة متكاملة من مصدر واحد متوافقة ومضمونة الأداء.',
    excerptEn:
      'At ONS Norway 2026, WEG demonstrated single-source motor, drive, and gearbox solutions engineered for extreme reliability.',
    sourceUrl: 'https://wegpress.net/2026/07/09/weg-to-showcase-motors-drives-and-gearboxes-at-ons-norway-2026/',
    publishedAt: '2026-07-09T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_services_div_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG تتوسع بإطلاق قسم مستقل للخدمات والصيانة الصناعية',
    titleEn: 'WEG expands with independent services division',
    excerptAr:
      'أنشأت WEG قسماً مستقلاً لخدمات الصيانة والتشغيل والدعم الفني لرفع مستوى خدمة ما بعد البيع وتأهيل المحركات والمغيرات والأنظمة الكبيرة حول العالم.',
    excerptEn:
      'In July 2026, WEG launched an independent services division dedicated to lifecycle maintenance, commissioning, repairs, and engineering support.',
    sourceUrl: 'https://wegpress.net/2026/07/01/weg-expands-with-independent-services-division/',
    publishedAt: '2026-07-01T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_hillhead_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'عرض محركات W22 Prime و W23 Sync+ IP65 في معرض Hillhead 2026',
    titleEn: 'WEG brought high-efficiency motor solutions to Hillhead 2026',
    exhibitionLocation: 'المملكة المتحدة · يونيو 2026',
    exhibitionShowcaseAr:
      'قدّمت محركات الخدمة الشاقة W22 Prime ومحرك W23 Sync+ بحماية IP65 للكسارات والمحاجر ومصانع الإسمنت والتعدين.',
    exhibitionShowcaseEn:
      'Displayed W22 Prime and IP65 W23 Sync+ motor lines built for quarrying, aggregates, recycling, and heavy-duty industrial applications.',
    excerptAr:
      'مهم للمقاولين والكسارات والمصانع في اليمن التي تواجه الغبار والحرارة والأحمال الثقيلة المستمرة.',
    excerptEn:
      'WEG presented its Hillhead 2026 press pack and live hardware featuring W22 Prime and W23 Sync+ motors engineered for harsh dusty sites.',
    sourceUrl: 'https://wegpress.net/2026/06/30/weg-brought-high-efficiency-motor-solutions-to-hillhead-2026/',
    publishedAt: '2026-06-30T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_bess_factory_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG تعلن عن مصنع جديد لأنظمة تخزين الطاقة بالبطاريات BESS',
    titleEn: 'WEG announces new BESS manufacturing facility',
    excerptAr:
      'استثمار صناعي كبير من WEG لتوسيع طاقتها الإنتاجية في أنظمة تخزين الكهرباء بالبطاريات BESS لدعم مشاريع الطاقة الشمسية واستقرار الشبكات الكهربائية.',
    excerptEn:
      'In June 2026, WEG announced a new dedicated manufacturing facility for Battery Energy Storage Systems (BESS) to meet surging global renewable demand.',
    sourceUrl: 'https://wegpress.net/2026/06/01/weg-announces-new-bess-manufacturing-facility/',
    publishedAt: '2026-06-01T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_europump_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG ترعى مؤتمر Europump 2026 الأوروبي لصناعة المضخات',
    titleEn: 'WEG sponsors Europump 2026',
    excerptAr:
      'تأكيد مباشر على شراكة WEG الاستراتيجية مع أكبر مصنّعي المضخات في أوروبا وتكامل محركاتها ومغيراتها (مثل CFW500) مع معايير قطاع المياه الأوروبية 50 Hz.',
    excerptEn:
      'WEG sponsored Europump 2026, reinforcing close collaboration with European pump manufacturers on 50 Hz IEC efficiency and smart pumping.',
    sourceUrl: 'https://wegpress.net/2026/05/22/weg-sponsors-europump-2026/',
    publishedAt: '2026-05-22T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_sps_italia_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'عرض أنظمة القيادة والأتمتة الذكية في معرض SPS Italia 2026',
    titleEn: 'WEG to highlight intelligent drive systems at SPS Italia 2026',
    exhibitionLocation: 'بارما، إيطاليا · مايو 2026',
    exhibitionShowcaseAr:
      'قدّمت أحدث أنظمة التحكم الذكي ومغيرات السرعة المتوافقة مع معايير الأتمتة الصناعية الأوروبية.',
    exhibitionShowcaseEn:
      'Showcased intelligent variable speed drives and automation platforms tailored for smart manufacturing.',
    excerptAr:
      'معرض أوروبي رائد للأتمتة الصناعية استعرضت فيه WEG تكامل مغيرات السرعة مع أنظمة التحكم الحديثة وتوفير الطاقة.',
    excerptEn:
      'At SPS Italia 2026, WEG demonstrated connected drive and automation ecosystems designed for flexible, energy-efficient factories.',
    sourceUrl: 'https://wegpress.net/2026/05/05/weg-to-highlight-intelligent-drive-systems-at-sps-italia-2026/',
    publishedAt: '2026-05-05T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_hannover_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'حضور قوي لـ WEG في معرض هانوفر الصناعي Hannover Messe 2026',
    titleEn: 'WEG highlights integrated technologies for automation and energy efficiency at Hannover Messe',
    exhibitionLocation: 'هانوفر، ألمانيا · 20–24 أبريل 2026 (القاعة 12، جناح E45)',
    exhibitionShowcaseAr:
      'تحت شعار "Think Tech Forward" وضمن جناح البرازيل، استعرضت WEG منظومتها الكاملة من توليد الطاقة حتى الأتمتة والتحكم والمحركات عالية الكفاءة IE5.',
    exhibitionShowcaseEn:
      'Operating in Hall 12 Stand E45 under "Think Tech Forward", WEG presented integrated electrification, digital automation, and energy-efficiency systems spanning generation to end-use.',
    excerptAr:
      'أكبر معرض صناعي عالمي في 2026؛ ركزت فيه WEG على حلول خفض الكربون ورفع كفاءة المحركات وربط المصانع بأنظمة المراقبة الرقمية.',
    excerptEn:
      'At Hannover Messe 2026 (Hall 12, Stand E45), WEG showcased scalable automation, high-efficiency motors, and clean energy solutions helping manufacturers meet global efficiency targets.',
    sourceUrl: 'https://wegpress.net/2026/04/22/weg-highlights-integrated-technologies-for-automation-and-energy-efficiency-at-hannover-messe/',
    publishedAt: '2026-04-22T10:00:00.000Z',
    year: 2026,
    imageUrl: WEG_HERO_IMG,
  },
  {
    id: 'weg_expo_maintenance_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تستعرض خبرات الصيانة والتأهيل في معرض Maintenance 2026',
    titleEn: 'WEG to demonstrate service expertise at Maintenance 2026',
    exhibitionLocation: 'معرض Maintenance 2026 · مارس 2026',
    exhibitionShowcaseAr:
      'قدّمت برامج الصيانة الوقائية وإعادة تأهيل المحركات الصناعية والمراقبة التنبؤية لمنع الأعطال المكلفة.',
    exhibitionShowcaseEn:
      'Demonstrated predictive maintenance, motor diagnostics, and lifecycle service expertise.',
    excerptAr:
      'حلول عملية تزيد عمر المعدات وتقلل توقف خطوط الإنتاج والمحطات الحيوية.',
    excerptEn:
      'WEG highlighted preventive service programs and digital monitoring tools to maximize uptime for industrial operators.',
    sourceUrl: 'https://wegpress.net/2026/03/18/weg-to-demonstrate-service-expertise-at-maintenance-2026/',
    publishedAt: '2026-03-18T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_aqua_nl_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تعرض محركات عالية الكفاءة لقطاع المياه في معرض Aqua Netherlands 2026',
    titleEn: 'WEG to showcase high-efficiency motors at Aqua Netherlands 2026',
    exhibitionLocation: 'هولندا · مارس 2026',
    exhibitionShowcaseAr:
      'ركزت على المحركات عالية الكفاءة المخصصة لمضخات المياه ومحطات المعالجة والتحلية بنظام 50 هرتز IEC.',
    exhibitionShowcaseEn:
      'Showcased 50 Hz IEC high-efficiency electric motors engineered specifically for water utilities, pumping stations, and treatment plants.',
    excerptAr:
      'تكامل مباشر مع مجال عمل الوكالة في اليمن بين مضخات لوارا ومحركات ومغيرات ويج في مشاريع المياه.',
    excerptEn:
      'At Aqua Netherlands 2026, WEG exhibited reliable, low-loss electric motors tailored for municipal water and wastewater infrastructure.',
    sourceUrl: 'https://wegpress.net/2026/03/13/weg-to-showcase-high-efficiency-motors-at-aqua-netherlands-2026/',
    publishedAt: '2026-03-13T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_uae_pipeline_2026',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: تحديث إدارة خطوط الأنابيب في الإمارات بتقنيات WEG',
    titleEn: "Revolutionising the UAE's pipeline management",
    excerptAr:
      'قصة نجاح إقليمية لتوظيف حلول WEG في التحكم الدقيق بالمضخات وخطوط النقل بالشرق الأوسط لرفع الأمان وتقليل الفاقد التشغيلي.',
    excerptEn:
      'Regional case study highlighting WEG engineering solutions improving efficiency and reliability in UAE pipeline management.',
    sourceUrl: 'https://wegpress.net/2026/03/02/revolutionising-the-uaes-pipeline-management/',
    publishedAt: '2026-03-02T11:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_energyweek_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تستعرض حلول تخزين الطاقة في معرض EnergyWeek 2026',
    titleEn: 'WEG to showcase energy storage solutions at EnergyWeek 2026',
    exhibitionLocation: 'EnergyWeek 2026 · مارس 2026',
    exhibitionShowcaseAr:
      'قدّمت منظومات تخزين الكهرباء بالبطاريات ودمجها مع الطاقة المتجددة والشبكات الصناعية.',
    exhibitionShowcaseEn:
      'Showcased battery energy storage systems and smart grid integration technologies.',
    excerptAr:
      'توجه واضح نحو استقرار الكهرباء وتقليل الاعتماد على الوقود الأحفوري في المشاريع الصناعية والتجارية.',
    excerptEn:
      'WEG presented utility and industrial energy storage technologies designed to balance renewable generation.',
    sourceUrl: 'https://wegpress.net/2026/03/02/weg-to-showcase-energy-storage-solutions-at-energyweek-2026/',
    publishedAt: '2026-03-02T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_prod_gear_tool_2026',
    brand: 'weg',
    kind: 'product',
    titleAr: 'أداة رقمية جديدة من WEG لتسهيل اختيار علب التروس والمخفضات',
    titleEn: 'WEG streamlines gear selection with new digital tool',
    keySpecsAr: 'اختيار فني سريع عبر الإنترنت · دقة مطابقة المحرك مع علبة التروس WG20',
    excerptAr:
      'أطلقت WEG أداة رقمية تساعد المهندسين والموزعين على اختيار علب التروس الصناعية والمخفضات المتوافقة مع المحركات ومغيرات CFW500 بسرعة ودقة عالية.',
    excerptEn:
      'WEG launched a new digital selection tool streamlining specification of industrial gear units and geared motors paired with CFW drives.',
    sourceUrl: 'https://wegpress.net/2026/02/26/weg-streamlines-gear-selection-with-new-digital-tool/',
    publishedAt: '2026-02-26T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_cfia_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تعرض محركات ومغيرات موفرة للطاقة لمصانع الأغذية في CFIA Rennes 2026',
    titleEn: 'WEG brings energy-efficient motor and drive solutions to CFIA (Rennes)',
    exhibitionLocation: 'رين، فرنسا · فبراير 2026',
    exhibitionShowcaseAr:
      'حلول صحية عالية الكفاءة للمحركات ومغيرات السرعة مخصصة لخطوط إنتاج الأغذية والألبان والعصائر.',
    exhibitionShowcaseEn:
      'Demonstrated hygienic, energy-efficient motor and drive packages built for food processing plants.',
    excerptAr:
      'مناسب لقطاع مصانع الأغذية والتعبئة والمياه الغازية والمعدنية التي تتطلب موثوقية عالية وسهولة تنظيف.',
    excerptEn:
      'WEG showcased tailored motor and drive solutions targeting energy efficiency in food manufacturing at CFIA Rennes 2026.',
    sourceUrl: 'https://wegpress.net/2026/02/12/weg-brings-energy-efficient-motor-and-drive-solutions-to-cfia-rennes/',
    publishedAt: '2026-02-12T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_indumation_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'WEG تعرض حلول المحركات والمغيرات المتقدمة في معرض Indumation 2026',
    titleEn: 'WEG to showcase advanced motor and drive solutions at Indumation 2026',
    exhibitionLocation: 'بلجيكا · فبراير 2026',
    exhibitionShowcaseAr:
      'مغيرات السرعة الصناعية وأنظمة التحكم الذكية والمحركات عالية الكفاءة لتحديث خطوط الإنتاج.',
    exhibitionShowcaseEn:
      'Showcased advanced motor, VFD, and automation packages designed for industrial digitalization.',
    excerptAr:
      'تغطية لحلول الأتمتة الحديثة وتوفير الطاقة في المصانع الصناعية المتوسطة والكبيرة.',
    excerptEn:
      'At Indumation 2026, WEG exhibited next-generation drives and smart industrial motors.',
    sourceUrl: 'https://wegpress.net/2026/02/06/weg-to-showcase-advanced-motor-and-drive-solutions-at-indumation-2026/',
    publishedAt: '2026-02-06T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_portugal_lab_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG تفتتح مختبر اختبارات حديث في البرتغال لتعزيز ريادتها الأوروبية',
    titleEn: 'WEG unveils modern testing laboratory in Portugal, bolstering European leadership',
    excerptAr:
      'افتتحت WEG مختبراً متطوراً لاختبار المحركات الكبيرة وعالية الكفاءة في البرتغال وفق المعايير الأوروبية IEC 50 Hz، ما يعزز دقة ضمان الجودة وسرعة اعتماد الموديلات الجديدة قبل وصولها للأسواق.',
    excerptEn:
      'In January 2026, WEG inaugurated an advanced motor testing laboratory in Portugal to strengthen European IEC 50 Hz quality assurance and R&D capabilities.',
    sourceUrl: 'https://wegpress.net/2026/01/20/weg-unveils-modern-testing-laboratory-in-portugal-bolstering-european-leadership/',
    publishedAt: '2026-01-20T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_prod_water_tech_2026',
    brand: 'weg',
    kind: 'product',
    titleAr: 'تقنيات WEG عالية الكفاءة لقطاع المياه ومحطات الضخ (50 Hz)',
    titleEn: 'WEG showcases high-efficiency technologies for the water sector',
    keySpecsAr: '50 Hz IEC · محركات W22 ومغيرات CFW500 بميزة Pump Genius · تقليل فاقد الكهرباء والمطرقة المائية',
    excerptAr:
      'حلول مخصصة لشركات المياه ومشاريع الضخ الزراعية والحكومية تجمع بين كفاءة المحركات والتحكم الذكي بالضغط والتدفق لحماية الشبكات وخفض استهلاك الديزل والكهرباء.',
    excerptEn:
      'Overview of WEG’s high-efficiency 50 Hz motor, drive, and soft-starter technologies built specifically for modern water utilities and pumping stations.',
    sourceUrl: 'https://wegpress.net/2026/01/14/weg-showcases-high-efficiency-technologies-for-the-water-sector/',
    publishedAt: '2026-01-14T10:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_expo_hillhead_2026',
    brand: 'weg',
    kind: 'exhibition',
    titleAr: 'مشاركة WEG في معرض Hillhead 2026 بعرض محركات W22 Prime وW23 Sync+ وWG20',
    titleEn: "WEG'S HILLHEAD PRESS PACK 2026",
    exhibitionLocation: 'معرض Hillhead · المملكة المتحدة · يونيو 2026',
    exhibitionShowcaseAr:
      'عرضت أحدث محركات الخدمة الشاقة والكسارات ومواد البناء وإعادة التدوير: W22 Prime، W23 Sync+ فائقة الكفاءة، المحرك المدمج W80 AXgen، وعلب التروس الصناعية WG20.',
    exhibitionShowcaseEn:
      'Showcased W22 Prime, W23 Sync+, W80 AXgen, and WG20 geared motors engineered for quarrying, construction, and heavy industrial uptime.',
    excerptAr:
      'حزمة صحفية شاملة توضح حلول WEG الموجهة للكسارات والمقاولات ومصانع الأسمنت والبنية التحتية لتحسين الاعتمادية وتقليل التوقفات واستهلاك الكهرباء.',
    excerptEn:
      'Press pack previewing WEG high-efficiency motor and WG20 geared motor solutions for quarrying, construction, and recycling applications at Hillhead 2026.',
    sourceUrl: 'https://wegpress.net/2026/06/22/wegs-hillhead-press-pack-2026/',
    publishedAt: '2026-06-22T09:54:58.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_grid_stability_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'كيف تعزز المكثفات التزامنية من WEG استقرار الشبكات مع الطاقة الشمسية والرياح',
    titleEn: 'Ensuring grid stability with WEG rotating synchronous condensers',
    excerptAr:
      'تحليل فني من WEG حول دور المكثفات التزامنية الدوارة في تثبيت الجهد والتردد وتقليل الانقطاعات مع توسع مشاريع الطاقة الشمسية وطاقة الرياح في شبكات الكهرباء الحديثة.',
    excerptEn:
      'WEG explains how rotating synchronous condensers stabilize voltage and frequency as solar and wind power generation scales up.',
    sourceUrl: 'https://wegpress.net/2026/03/02/ensuring-grid-stability/',
    publishedAt: '2026-03-02T15:24:34.000Z',
    year: 2026,
  },
  {
    id: 'weg_case_cooling_energy_2026',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: حلول تبريد هوائي عالية الكفاءة من WEG لقطاع الطاقة بالشرق الأوسط',
    titleEn: 'Cooling the future of energy production',
    keySpecsAr: 'شراكة WEG و D’Hondt Thermal Solutions · تبريد بدون ماء · مناسب للمناخات الحارة بالشرق الأوسط',
    excerptAr:
      'تعاونت WEG مع شركة D’Hondt Thermal Solutions الفرنسية لتقديم جيل جديد من حلول التبريد الهوائي الصناعية دون ماء أو غازات تبريد لحماية المعدات وإطالة عمر المحطات في الأجواء الحارة والجافة بالشرق الأوسط.',
    excerptEn:
      'WEG partnered with D’Hondt Thermal Solutions to deliver water-free industrial air-cooling solutions engineered for harsh, high-temperature Middle East energy facilities.',
    sourceUrl: 'https://wegpress.net/2026/02/03/cooling-the-future-of-energy-production/',
    publishedAt: '2026-02-03T11:24:23.000Z',
    year: 2026,
  },
  {
    id: 'weg_news_finland_office_2026',
    brand: 'weg',
    kind: 'news',
    titleAr: 'WEG توسّع حضورها الأوروبي بافتتاح مكتب جديد في فنلندا',
    titleEn: 'WEG expands Nordic operations with new office in Finland',
    excerptAr:
      'افتتحت WEG مكتباً جديداً في مدينة بييتارساري بفنلندا ضمن فرع WEG Scandinavia لدعم قطاع المحركات ومغيرات السرعة وعلب التروس في شمال أوروبا.',
    excerptEn:
      'WEG expanded its Nordic operations with a new office in Pietarsaari, Finland, strengthening motor, drive, and gearbox support across Scandinavia.',
    sourceUrl: 'https://wegpress.net/2026/01/12/weg-expands-nordic-operations-with-new-office-in-finland/',
    publishedAt: '2026-01-12T14:22:00.000Z',
    year: 2026,
  },

  // ============ LOWARA (Xylem) — OFFICIAL CASE STUDIES & TECHNICAL BULLETINS ============
  {
    id: 'lowara_cs_burj_khalifa',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: مضخات Lowara ترفع المياه في برج خليفة — أطول مبنى في العالم',
    titleEn: "Xylem Lowara Pumps Deliver the Height of Performance in the World's Tallest Building (Burj Khalifa)",
    keySpecsAr: 'مرجع عالمي للمباني الشاهقة · رفع ضغط وتكييف مركزي · موثوقية تشغيل مستمر 24/7',
    excerptAr:
      'أبرز دراسة حالة رسمية من مصنع Lowara: تشغيل أنظمة رفع الضغط والتبريد والمرافق الحيوية في برج خليفة بدبي. يبرهن هذا المشروع للمقاولين والمستثمرين في الأبراج والفنادق والمستشفيات باليمن على قدرة مضخات لوارا على العمل بأقصى ضغط وكفاءة دون توقف.',
    excerptEn:
      'Official Xylem Lowara case study highlighting high-efficiency vertical multistage and booster pumping systems supplying reliable pressure boosting and HVAC performance inside Burj Khalifa, Dubai.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/xylem-lowara-pumps-deliver-the-height-of-performance-in-the-worlds-tallest-building/',
    publishedAt: '2026-04-10T09:00:00.000Z',
    year: 2026,
    imageUrl: LOWARA_HERO_IMG,
  },
  {
    id: 'lowara_cs_landmark_pinnacle',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: برج Landmark Pinnacle (75 طابقاً) في لندن بمضخات Lowara الذكية',
    titleEn: "Xylem Water Pumps Selected for London's Tallest Residential Tower (Landmark Pinnacle)",
    keySpecsAr: '75 طابقاً · مضخات Lowara + متحكمات سرعة · رفع ضغط وتدفئة ومياه مبردة',
    excerptAr:
      'اختارت إدارة أطول برج سكني في لندن منظومة مضخات Lowara ومتحكمات السرعة المتغيرة لتغطية جميع أنظمة رفع الضغط والمياه الباردة والساخنة والتكييف. مثال عملي مباشر لمشاريع الأبراج السكنية والتجارية الكبرى في اليمن.',
    excerptEn:
      'Official Lowara case study detailing how multistage booster sets and variable speed controllers supply heating, chilled water, and potable boosting throughout the 75-storey Landmark Pinnacle tower in Canary Wharf, London.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/xylem-water-pumps-selected-for-londons-tallest-residential-tower/',
    publishedAt: '2026-04-06T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_cs_leisure_hydrovarx',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: تحديث معلم ترفيهي تاريخي باستخدام مضخات Lowara مع hydrovar X',
    titleEn: 'Bringing Modern Efficiency to a Historic Leisure Landmark (Lowara + hydrovar X)',
    keySpecsAr: 'hydrovar X مدمج · تقليص حجم لوحات الكهرباء · توفير الطاقة وسهولة التركيب',
    excerptAr:
      'توضح هذه الحالة الرسمية كيف استُخدمت مضخات Lowara المزوّدة بمحركات ومغيرات hydrovar X المدمجة في تجديد موقع ترفيهي تاريخي ببريطانيا بالتعاون مع FT Leisure، مما قلّص مساحة غرف المضخات ولوحات الكهرباء وخفّض استهلاك الطاقة بشكل فوري.',
    excerptEn:
      'Xylem UK case study showcasing Lowara pumps paired with pump-mounted hydrovar X drives, reducing control cabinet footprint, speeding installation, and lowering lifecycle electricity costs.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/bringing-modern-efficiency-to-a-historic-leisure-landmark/',
    publishedAt: '2026-04-02T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_cs_waldviertel_water',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: تأمين إمدادات مياه الشرب لإقليم Waldviertel بمضخات Lowara 50 Hz',
    titleEn: 'Future-Proof Water Supply for the Waldviertel Region (Lowara)',
    keySpecsAr: 'شبكات مياه بلديات · 50 Hz IEC · كفاءة هيدروليكية عالية واعتمادية مستمرة',
    excerptAr:
      'دراسة حالة في مشاريع المياه الحكومية والريفية توضح كيف تؤمّن مضخات Lowara شبكات مياه الشرب للمجتمعات والقرى بتكلفة تشغيل منخفضة وصيانة ميسّرة — وهي تجربة شديدة الصلة بمشاريع مياه المدن والأرياف في الجمهورية اليمنية.',
    excerptEn:
      'Official Xylem case study describing a modern regional drinking water supply installation powered by Lowara 50 Hz pumps engineered for reliability and lower power draw.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/future-proof-water-supply-for-the-waldviertel-region/',
    publishedAt: '2026-03-29T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_cs_service_water',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: تحديث دائرة مياه الخدمة الصناعية بمضخات Lowara عالية الكفاءة',
    titleEn: 'Modernisation of the Service Water Circuit (Lowara Case Study)',
    keySpecsAr: 'تحديث المصانع · خفض استهلاك الكهرباء · استبدال مباشر سهل الصيانة',
    excerptAr:
      'نشرة تطبيقية تشرح كيف حقق أحد المصانع توفيراً ملموساً في الطاقة وتراجعاً في الأعطال عند تحديث دائرة مياه الخدمة والتبريد باستخدام مضخات Lowara الحديثة عالية الكفاءة.',
    excerptEn:
      'Case study detailing industrial service-water circuit modernization using high-efficiency Lowara centrifugal pumps to cut energy usage and boost plant uptime.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/modernisation-of-the-service-water-circuit/',
    publishedAt: '2026-03-25T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_cs_molino_stucky',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: فندق Molino Stucky هيلتون في البندقية بمضخات Lowara',
    titleEn: 'The Molino Stucky Hilton Venice — Lowara Pumping Systems',
    keySpecsAr: 'فنادق ومنتجعات · تشغيل صامت · تكييف ورفع ضغط وحماية من انقطاع المياه',
    excerptAr:
      'تطبيق مرجعي لقطاع الفنادق والمستشفيات الفاخرة: توفر مضخات Lowara تدفقاً مستقراً وهدوءاً تاماً للنزلاء مع حماية ضد المطرقة المائية وكفاءة عالية في استهلاك الطاقة.',
    excerptEn:
      'Hospitality case study illustrating Lowara pumping systems serving the historic Molino Stucky Hilton hotel in Venice with quiet, reliable pressure boosting and HVAC circulation.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/italy-venice-lowara-the-molino-stucky/',
    publishedAt: '2026-03-21T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_cs_esh_scrubbers',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'دراسة حالة: مضخات Lowara e-SH ستانلس ستيل لتنقية الهواء والعمليات الصناعية',
    titleEn: 'Lowara e-SH Stainless Steel Pumps for Industrial Air Scrubbers',
    keySpecsAr: 'ستانلس ستيل AISI 316L · مقاومة عالية للتآكل · سوائل كيميائية وصناعية',
    excerptAr:
      'تُظهر هذه الحالة كفاءة سلسلة Lowara e-SH المصنوعة من الستانلس ستيل 316L في بيئات الغازات والسوائل القاسية بالمصانع ومحطات التحلية والكيماويات.',
    excerptEn:
      'Industrial case study featuring Lowara e-SH AISI 316L stainless steel pumps operating reliably in corrosive air-scrubber and process circuits.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/lowara-e-sh-pumps-used-for-air-scrubbers-of-inno/',
    publishedAt: '2026-03-17T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'lowara_bulletin_hydrovar_savings',
    brand: 'lowara',
    kind: 'case_study',
    titleAr: 'نشرة فنية: كيف توفر أنظمة Lowara e-SV / e-NSC مع hydrovar X حتى 70–85% من الطاقة',
    titleEn: 'Technical Bulletin: Energy Savings with Lowara e-SV, e-NSC & hydrovar X (50 Hz)',
    keySpecsAr: 'نشرة رسمية · توفير طاقة 70–85% عند الأحمال الجزئية · 50 Hz IEC · تكييف ورفع ضغط',
    excerptAr:
      'نشرة فنية تعليمية ممتازة لتسويق أنظمة Lowara الذكية على العملاء والمستثمرين في اليمن: تشرح بالمنطق العملي كيف يؤدي خفض سرعة المضخة عند انخفاض الطلب على المياه إلى توفير هائل في كهرباء المولدات أو الطاقة الشمسية وإطالة عمر الميكانيكال سيل والأنابيب.',
    excerptEn:
      'Official Xylem Lowara technical application bulletin summarizing how variable speed control via hydrovar / hydrovar X on e-SV and e-NSC pumps achieves 70–85% energy reductions compared to fixed-speed throttling.',
    sourceUrl: 'https://www.xylem.com/en-uk/resources/case-studies/?FacetsString=35',
    publishedAt: '2026-03-10T09:00:00.000Z',
    year: 2026,
  },

  // ============ WEG — ADDITIONAL OFFICIAL CASE STUDIES & TECHNICAL BULLETINS ============
  {
    id: 'weg_cs_feed_mills_2026',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: دعم مصانع ومطاحن الأعلاف العالمية بمحركات ومغيرات WEG',
    titleEn: 'Supporting feed mills in increasingly global markets',
    keySpecsAr: 'مطاحن وصوامع · بيئات غبار ثقيل · عزم إقلاع عالي وكفاءة 50 Hz',
    excerptAr:
      'دراسة حالة حديثة من WEG لعام 2026 توضح كيفية تشغيل المطاحن والسيور الناقلة والخلّاطات بكفاءة وموثوقية عالية في بيئات الغبار والأحمال المتقلبة، وهو تطبيق مباشر لمطاحن الحبوب ومصانع الأغذية في اليمن.',
    excerptEn:
      '2026 WEG application case study showing how high-efficiency motors, drives, and gear units power modern feed mills and grain processing facilities.',
    sourceUrl: 'https://wegpress.net/2026/09/03/supporting-feed-mills-in-increasingly-global-markets/',
    publishedAt: '2026-09-03T10:15:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_cs_crane_retrofit',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'دراسة حالة: تحديث نظام قيادة رافعة علوية في ميناء صناعي بمغيرات WEG',
    titleEn: "WEG retrofits port's overhead crane drive system",
    keySpecsAr: 'موانئ ورافعات · تحديث لوحات التحكم · أمان وتشغيل ناعم وتقليل الأعطال',
    excerptAr:
      'حالة ميدانية توثّق نجاح تحديث رافعات الموانئ والمخازن الثقيلة باستخدام مغيرات سرعة WEG، مما رفع دقة التحكم بالحمولة وخفّض استهلاك الكهرباء وتكاليف الصيانة.',
    excerptEn:
      'Official WEG retrofit case study demonstrating modernization of an industrial port overhead crane using variable speed drives for smoother handling and higher safety.',
    sourceUrl: 'https://wegpress.net/2024/02/21/weg-retrofits-ports-overhead-crane-drive-system/',
    publishedAt: '2026-02-21T09:00:00.000Z',
    year: 2026,
  },
  {
    id: 'weg_bulletin_cfw500_pump_genius',
    brand: 'weg',
    kind: 'case_study',
    titleAr: 'نشرة فنية: دمج محرك WEG W22 مع مغير CFW500 وميزة Pump Genius لمحطات المياه',
    titleEn: 'Technical Bulletin: WEG W22 Motor & CFW500 VSD with Pump Genius (50 Hz IEC)',
    keySpecsAr: 'نشرة رسمية · منع المطرقة المائية · وضع النوم والاستيقاظ · كشف الكسر والانسداد · IP66',
    excerptAr:
      'نشرة تطبيقية شاملة لعملاء المضخات والآبار في اليمن: تشرح المزايا المدمجة داخل مغير السرعة CFW500 (بدون PLC خارجي) وتشمل تعبئة الأنابيب الناعمة لمنع المطرقة المائية، الإيقاف التلقائي عند انخفاض الطلب، إنذارات انكسار أو انسداد الأنبوب، وخفض استهلاك الكهرباء.',
    excerptEn:
      'WEG technical application bulletin explaining how pairing W22 50 Hz IEC motors with CFW500 drives featuring Pump Genius firmware delivers pipe charging (anti-water-hammer), sleep/wake-up energy savings, and broken/clogged pipe protection.',
    sourceUrl: 'https://wegpress.net/feed/?s=case+study',
    publishedAt: '2026-02-15T09:00:00.000Z',
    year: 2026,
    imageUrl: WEG_VFD_IMG,
  },
];

// ========================================================================
// Official LOWARA 50 Hz (IEC) — ENGLISH ONLY (Catalog + Manual + Technical)
// Complete coverage: 4", 6", 8", 10", 12" Submersible Pumps & Motors + Surface
// Source: xylem.com / xylect.com ONLY
// ========================================================================
export const INITIAL_LOWARA_CATALOGS: LowaraCatalogItem[] = [
  // ---- Submersible Borehole Pumps (4", 6", 8", 10", 12") ----
  {
    id: 'cat_lowara_z6_6in_50hz',
    brand: 'lowara',
    category: 'submersible_pumps',
    titleAr: 'المضخات الغاطسة قطر 6 هنش — Lowara Z6 / ZN6 (إنجليزي · 50 Hz)',
    titleEn: 'Lowara Z6 / ZN6 6-Inch Submersible Borehole Pumps — 50 Hz (EN PDF)',
    series: 'Z6 / ZN6 · 6 هنش',
    descriptionAr:
      'مضخات آبار غاطسة قطر 6 هنش للآبار العميقة بتردد 50 هرتز. تدفق حتى 78 م³/س ورفع حتى 700 متر وقدرات من 0.55 حتى 55 كيلوواط. تتوفر بستانلس ستيل AISI 304 (Z6) أو AISI 316 المقاوم للتآكل (ZN6) مع تحمل ممتاز للرمل وسهولة الصيانة.',
    descriptionEn:
      'Official English 50 Hz IEC PDF brochure and technical curves for Lowara Z6 (AISI 304) and ZN6 (AISI 316) 6-inch multistage submersible borehole pumps. Flow up to 78 m³/h, head up to 700 m, power 0.55–55 kW.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/brochure/z6-ed-en.pdf',
    backupUrl: 'https://brownbros.com.au/files/Technical_Data/TECHNICAL_Lowara_Z6_BBE.pdf',
    formatLabel: 'PDF رسمي · 6 هنش · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_z8_8in_50hz',
    brand: 'lowara',
    category: 'submersible_pumps',
    titleAr: 'المضخات الغاطسة قطر 8 هنش — Lowara Z8 / ZR8 (إنجليزي · 50 Hz)',
    titleEn: 'Lowara Z8 / ZR8 8-Inch Submersible Borehole Pumps — 50 Hz (EN PDF)',
    series: 'Z8 / ZR8 · 8 هنش',
    descriptionAr:
      'مضخات آبار غاطسة قطر 8 هنش لمشاريع المياه والزراعة الكبيرة بتردد 50 هرتز. تدفق حتى 180 م³/س ورفع حتى 550 متر وقدرات من 5.5 حتى 150 كيلوواط. تتوفر بستانلس 304 (Z8) أو دوبلكس عالي التحمل (ZR8) للمياه عالية الملوحة والرمل.',
    descriptionEn:
      'Official English 50 Hz IEC PDF technical brochure for Lowara Z8 (AISI 304) and ZR8 (Duplex stainless steel) 8-inch borehole pumps. Flow up to 180 m³/h, head up to 550 m, power 5.5–150 kW, dynamic wear rings.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191005681_b_w11-2017_z8-z10-z12-50hz_en_xylem-2.pdf',
    formatLabel: 'PDF رسمي · 8 هنش · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_z10_z12_50hz',
    brand: 'lowara',
    category: 'submersible_pumps',
    titleAr: 'المضخات الغاطسة قطر 10 و12 هنش — Lowara Z10 / Z12 (إنجليزي · 50 Hz)',
    titleEn: 'Lowara Z10 / Z12 & ZR10 / ZR12 10"–12" Borehole Pumps — 50 Hz (EN PDF)',
    series: 'Z10 / Z12 · 10–12 هنش',
    descriptionAr:
      'مضخات آبار ضخمة قطر 10 هنش (تدفق حتى 350 م³/س) و12 هنش (تدفق حتى 520 م³/س) ورفع حتى 545 متر وقدرات حتى 350 كيلوواط. كفاءة هيدروليكية تتجاوز 80% لمحطات الضخ الحكومية والمزارع الكبرى.',
    descriptionEn:
      'Official English 50 Hz technical brochure PDF for Lowara Z10 (up to 350 m³/h) and Z12 (up to 520 m³/h) heavy-duty 10-inch and 12-inch borehole pumps in AISI 304 or Duplex (ZR10/ZR12), up to 545 m head and 350 kW.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191005681_b_w11-2017_z8-z10-z12-50hz_en_xylem-2.pdf',
    formatLabel: 'PDF رسمي · 10–12 هنش',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_egs_4in_50hz',
    brand: 'lowara',
    category: 'submersible_pumps',
    titleAr: 'المضخات الغاطسة قطر 4 هنش — Lowara e-GS / 4GS (إنجليزي · 50 Hz)',
    titleEn: 'Lowara e-GS / 4GS 4-Inch Submersible Borehole Pumps — 50 Hz (EN PDF)',
    series: 'e-GS / 4GS · 4 هنش',
    descriptionAr:
      'مضخات آبار 4 هنش للمنازل والمزارع الصغيرة بتردد 50 هرتز (2900 دورة/دقيقة). تدفق حتى 22 م³/س ورفع حتى 340 متر وقدرات من 0.37 إلى 7.5 كيلوواط. مراوح عائمة من الستانلس ستيل تتحمل رملاً حتى 150 غ/م³.',
    descriptionEn:
      'Official English 50 Hz IEC PDF brochure for Lowara e-GS / 4GS 4-inch stainless steel borehole pumps. Flow up to 22 m³/h, head up to 340 m, power 0.37–7.5 kW, sand handling up to 150 g/m³.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/brochure/e-gs-series-en.pdf',
    backupUrl: 'https://onecdn.io/media/technischer-katalog-e-gs-series-50-hz-en-pdf-49e6174f-ed57-4f25-9e51-e4106b640259.pdf',
    formatLabel: 'PDF رسمي · 4 هنش · 50 Hz',
    archivedAt: '2026',
  },

  // ---- Submersible Borehole Motors (4", 6", 8", 10", 12") ----
  {
    id: 'cat_lowara_l6w_l6c_6in_50hz',
    brand: 'lowara',
    category: 'submersible_motors',
    titleAr: 'المحركات الغاطسة قطر 6 هنش — Lowara L6W و L6C (إنجليزي · 50 Hz)',
    titleEn: 'Lowara L6W & L6C 6-Inch Submersible Motors — 50 Hz (EN PDF)',
    series: 'L6W / L6C · 6 هنش',
    descriptionAr:
      'محركات غاطسة قطر 6 هنش مبردة بالماء بنظام 50 هرتز (380–415 فولت ثلاثي الطور، حماية IP68). L6W قابلة لإعادة اللف للصيانة الميدانية بقدرات من 4 إلى 37 كيلوواط (5.5–50 حصان)، وL6C بستانلس محكم الإغلاق.',
    descriptionEn:
      'Official English 50 Hz technical catalog PDF for Lowara L6W rewindable water-filled (4–37 kW / 5.5–50 HP) and L6C canned 6-inch submersible motors (380–415 V, IP68, NEMA flange mounting).',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191004851_d_w05-2017_lw-50hz_en2.pdf',
    formatLabel: 'PDF رسمي · محرك 6 هنش',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_l8w_8in_50hz',
    brand: 'lowara',
    category: 'submersible_motors',
    titleAr: 'المحركات الغاطسة قطر 8 هنش — Lowara L8W (إنجليزي · 50 Hz)',
    titleEn: 'Lowara L8W 8-Inch Rewindable Submersible Motors — 50 Hz (EN PDF)',
    series: 'L8W · 8 هنش',
    descriptionAr:
      'محركات غاطسة ثقيلة قطر 8 هنش مبردة بالماء وقابلة لإعادة اللف بقدرات من 30 إلى 93 كيلوواط (40 إلى 125 حصان) عند 50 هرتز (380–415 فولت، IP68). مصممة للعمل المتواصل في الآبار العميقة ومشاريع المياه الكبرى.',
    descriptionEn:
      'Official English 50 Hz technical catalog PDF for Lowara L8W 8-inch water-filled rewindable submersible motors (30–93 kW / 40–125 HP, 380–415 V, IP68). Engineered for heavy municipal and agricultural borehole duty.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191004851_d_w05-2017_lw-50hz_en2.pdf',
    formatLabel: 'PDF رسمي · محرك 8 هنش',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_l10w_l12w_50hz',
    brand: 'lowara',
    category: 'submersible_motors',
    titleAr: 'المحركات الغاطسة قطر 10 و12 هنش — L10W و L12W (إنجليزي · 50 Hz)',
    titleEn: 'Lowara L10W (10") & L12W (12") Submersible Motors — 50 Hz (EN PDF)',
    series: 'L10W / L12W · 10–12 هنش',
    descriptionAr:
      'محركات آبار ضخمة مبردة بالماء وقابلة لإعادة اللف عند 50 هرتز: L10W (قطر 10 هنش) بقدرات 93–150 كيلوواط (125–200 حصان)، وL12W (قطر 12 هنش) بقدرات 185–300 كيلوواط (250–400 حصان).',
    descriptionEn:
      'Official English 50 Hz technical catalog PDF for Lowara L10W (10-inch, 93–150 kW / 125–200 HP) and L12W (12-inch, 185–300 kW / 250–400 HP) water-filled rewindable submersible motors (IP68).',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191004851_d_w05-2017_lw-50hz_en2.pdf',
    formatLabel: 'PDF رسمي · 10–12 هنش',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_4os_l4c_4in_50hz',
    brand: 'lowara',
    category: 'submersible_motors',
    titleAr: 'المحركات الغاطسة قطر 4 هنش — 4OS و L4C (إنجليزي · 50 Hz)',
    titleEn: 'Lowara 4OS & L4C 4-Inch Submersible Motors — 50 Hz (EN PDF)',
    series: '4OS / L4C · 4 هنش',
    descriptionAr:
      'محركات 4 هنش بتردد 50 هرتز: 4OS بالزيت الغذائي قابلة لإعادة اللف (فاز واحد 0.37–4 kW، ثلاثة فاز 0.37–7.5 kW)، وL4C المبردة بالماء المحكمة الإغلاق للآبار العميقة حتى 300 متر.',
    descriptionEn:
      'Official English 50 Hz technical catalog PDF for Lowara 4OS oil-filled rewindable motors (0.37–4 kW 1~, 0.37–7.5 kW 3~) and L4C water-filled canned 4-inch motors (IP68, immersion up to 300 m).',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191004851_d_w05-2017_lw-50hz_en2.pdf',
    formatLabel: 'PDF رسمي · محرك 4 هنش',
    archivedAt: '2026',
  },

  // ---- Surface Pumps, Smart Drives & Selection Tool ----
  {
    id: 'cat_lowara_esv_50hz',
    brand: 'lowara',
    category: 'surface_pumps',
    titleAr: 'كتالوج مضخات Lowara e-SV الرأسية (إنجليزي · 50 Hz · PDF)',
    titleEn: 'Lowara e-SV Vertical Multistage Pumps — 50 Hz IEC (EN Catalog PDF)',
    series: 'e-SV · 50 Hz',
    descriptionAr:
      'الكتالوج الفني الرسمي المباشر بصيغة PDF بالإنجليزية بنظام 50 هرتز IEC (230/400 فولت) لتدفق حتى 160 م³/س ورفع حتى 330 متر.',
    descriptionEn:
      'Official English 50 Hz IEC technical catalog PDF for Lowara e-SV vertical multistage stainless steel pumps.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/technical-brochure/191002071_m_01-2024_esv-50hz_en.pdf',
    formatLabel: 'PDF رسمي · e-SV · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_ensc_50hz',
    brand: 'lowara',
    category: 'surface_pumps',
    titleAr: 'كتالوج مضخات Lowara e-NSC الأفقية (إنجليزي · 50 Hz · PDF)',
    titleEn: 'Lowara e-NSC End-Suction Pumps — 50 Hz EN 733 (EN Brochure PDF)',
    series: 'e-NSC · 50 Hz',
    descriptionAr:
      'الكتالوج والبروشور الرسمي المباشر بصيغة PDF بالإنجليزية وفق معيار EN 733 بتردد 50 هرتز للتكييف المركزي HVAC والمياه الصناعية بتدفق حتى 1,800 م³/س.',
    descriptionEn:
      'Official English 50 Hz EN 733 brochure PDF for Lowara e-NSC end-suction centrifugal pumps.',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/brochure/e-nsc-industrial-brochure_low_en.pdf',
    formatLabel: 'PDF رسمي · EN 733',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_hydrovarx_50hz',
    brand: 'lowara',
    category: 'surface_pumps',
    titleAr: 'دليل نظام hydrovar X الذكي (إنجليزي · IE5 · 50 Hz · PDF)',
    titleEn: 'Lowara hydrovar X IE5 Smart Drive — 50 Hz IEC (EN Manual PDF)',
    series: 'hydrovar X · 50 Hz',
    descriptionAr:
      'دليل التشغيل والتركيب الرسمي المباشر بصيغة PDF لمحركات IE5 مع مغير سرعة 400 فولت / 50 هرتز (3–22 كيلوواط).',
    descriptionEn:
      'Official English commissioning and operation manual PDF for Lowara hydrovar X IE5 drives (3–22 kW, 400 V / 50 Hz IEC).',
    url: 'https://www.xylem.com/siteassets/brand/lowara/resources/manual/e-hm-hydrovar-x-series-en.pdf',
    formatLabel: 'PDF رسمي · مانول EN',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_ehm_50hz',
    brand: 'lowara',
    category: 'surface_pumps',
    titleAr: 'كتالوج مضخات Lowara e-HM الأفقية (إصدار 2025 · 50 Hz · PDF)',
    titleEn: 'Lowara e-HM Horizontal Multistage Pumps — 50 Hz IEC (EN 11/2025 PDF)',
    series: 'e-HM · 50 Hz',
    descriptionAr:
      'الكتالوج الفني الأحدث المباشر بصيغة PDF (إصدار نوفمبر 2025) بالإنجليزية لمضخات e-HM ستانلس ستيل 304/316 بتردد 50 هرتز لرفع الضغط والتحلية.',
    descriptionEn:
      'Latest official English 50 Hz IEC technical catalog PDF (Nov 2025) for Lowara e-HM horizontal multistage stainless steel pumps.',
    url: 'https://amp.xylem.com/asset/71ae4a81-155e-40e2-80bc-10551176909a/191003921_J_11-2025_eHM-50Hz_EN.pdf',
    formatLabel: 'PDF رسمي · e-HM · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_lowara_xylect_50hz',
    brand: 'lowara',
    category: 'selection',
    titleAr: 'أداة Xylect لاختيار جميع مضخات لوارا 50 Hz وتوليد PDF إنجليزي',
    titleEn: 'Xylem Xylect Pump Selection — English 50 Hz PDF Technical Sheets',
    series: 'Xylect · 50 Hz',
    descriptionAr:
      'الأداة الرسمية من مصنع Xylem لاختيار أي مضخة (غاطسة 4/6/8/10/12 هنش أو سطحية) بنظام 50 Hz وتنزيل ورقة المواصفات الفنية PDF ورسومات CAD.',
    descriptionEn:
      'Official Xylem selection software generating English 50 Hz IEC hydraulic curves, technical PDF datasheets, and CAD drawings for all Lowara pumps and motors.',
    url: 'https://www.xylect.com',
    formatLabel: 'EN · 50 Hz · PDF فني',
    archivedAt: '2026',
  },
];

// ========================================================================
// Official WEG 50 Hz (IEC) — ENGLISH ONLY (Catalog + Manual + Technical)
// Source: direct verified PDFs from static.weg.net CDN (HTTP 200)
// ========================================================================
export const INITIAL_WEG_CATALOGS: LowaraCatalogItem[] = [
  {
    id: 'cat_weg_cfw500_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'كتالوج ومانول وفني مغير السرعة WEG CFW500 (إنجليزي · 50 Hz)',
    titleEn: 'WEG CFW500 Variable Speed Drive — 50 Hz IEC (EN: Catalog & Technical PDF)',
    series: 'CFW500 · 50 Hz',
    descriptionAr:
      'الكتالوج الرسمي والمواصفات الفنية المباشرة بصيغة PDF بالإنجليزية لمغير السرعة CFW500 (380–480 فولت / 50 هرتز IEC، 0.18–132 كيلوواط) مع نظام Pump Genius للمضخات.',
    descriptionEn:
      'Official English IEC PDF catalog and technical data for WEG CFW500 VFDs (380–480 V / 50 Hz, 0.18–132 kW) with built-in Pump Genius and SoftPLC.',
    url: 'https://static.weg.net/medias/downloadcenter/h3d/h0f/WEG-CFW500-50036259-en.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_w22_iec_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'كتالوج ومانول وفني محركات WEG W22 / W22 Prime (إنجليزي · 50 Hz)',
    titleEn: 'WEG W22 Three-Phase Motors — 50 Hz IEC (EN: Catalog PDF)',
    series: 'W22 / W22 Prime · 50 Hz',
    descriptionAr:
      'الكتالوج الرسمي المباشر بصيغة PDF بالإنجليزية لمحركات IEC ثلاثية الطور 400 فولت / 50 هرتز (مقاسات 63–355، IE3/IE4/IE5) للأجواء الحارة والخدمة الشاقة.',
    descriptionEn:
      'Official English IEC 50 Hz PDF catalog and technical sheets for WEG W22 cast-iron motors (400 V / 50 Hz, frames 63–355, IE3/IE4/IE5).',
    url: 'https://static.weg.net/medias/downloadcenter/h19/hb3/WEG-WMO-W22-50024206-en.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_ssw900_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'دليل المستخدم الرسمي لأجهزة البدء الناعم WEG SSW900 (إنجليزي · 50 Hz)',
    titleEn: 'WEG SSW900 Digital Soft-Starter — User Manual (EN PDF)',
    series: 'SSW900 · 50 Hz',
    descriptionAr:
      'مانول التشغيل والتركيب المباشر بصيغة PDF بالإنجليزية لأجهزة البدء الناعم (10–1400 أمبير / 50 هرتز IEC) مع حماية مضخات المياه ومنع المطرقة المائية.',
    descriptionEn:
      'Official English user manual PDF for WEG SSW900 soft-starters (10–1,400 A, 50 Hz) covering installation, wiring, built-in bypass, and pump control.',
    url: 'https://static.weg.net/medias/downloadcenter/h5b/h25/WEG-SSW900-user-manual-10005616165-en.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_cfw11_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'كتالوج مغيرات القدرات الكبيرة WEG CFW11 (إنجليزي · 50 Hz)',
    titleEn: 'WEG CFW11 High-Power Variable Speed Drive — Brochure (EN PDF)',
    series: 'CFW11 · 50 Hz',
    descriptionAr:
      'البروشور والكتالوج المباشر بصيغة PDF لحلول مغير السرعة الصناعي للقدرات الكبيرة والمصانع ومحطات المياه بنظام 380–480 فولت / 50 هرتز.',
    descriptionEn:
      'Official English brochure PDF for WEG CFW11 advanced variable frequency drives targeting large pumps, compressors, and heavy industrial automation.',
    url: 'https://static.weg.net/medias/downloadcenter/h6e/hb9/WEG-CFW11-brochure-50019076-en.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_cfw900_apps_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'دليل تطبيقات المضخات والصناعة لمغير السرعة WEG CFW900 (إنجليزي · PDF)',
    titleEn: 'WEG CFW900 Applications & Pump Genius Guide (EN PDF)',
    series: 'CFW900 · Pump Genius',
    descriptionAr:
      'الدليل الرسمي المباشر لتطبيقات مغير السرعة CFW900 بما يشمل وظائف Pump Genius للمضخات، التحكم المتجهي، والاتصالات الصناعية.',
    descriptionEn:
      'Official English applications guide PDF for WEG CFW900 drives including Pump Genius multi-pump control, PLC functions, and automation features.',
    url: 'https://static.weg.net/medias/downloadcenter/hdf/h64/WEG-CFW900-applications-guide-10012822013-en.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_w51_hd_50hz',
    brand: 'weg',
    category: 'drives_motors',
    titleAr: 'كتالوج محركات الخدمة الشاقة WEG W51 HD (إنجليزي · PDF)',
    titleEn: 'WEG W51 HD Severe-Duty Industrial Motors — Brochure (EN PDF)',
    series: 'W51 HD · 50 Hz',
    descriptionAr:
      'البروشور الرسمي المباشر بصيغة PDF لمحركات الخدمة الشاقة W51 HD المخصصة للمشاريع الصناعية الكبرى والمحطات ذات التشغيل المتواصل.',
    descriptionEn:
      'Official English brochure PDF for WEG W51 HD severe-duty industrial motors engineered for demanding continuous-duty installations.',
    url: 'https://static.weg.net/medias/downloadcenter/hec/h2a/WEG-WMO-W51-HD-electric-motor-50118395-brochure-english-web.pdf',
    formatLabel: 'PDF رسمي · EN · 50 Hz',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_w80_axgen_50hz',
    brand: 'weg',
    category: 'selection',
    titleAr: 'كتالوج المحركات المدمجة WEG W80 AXgen (إنجليزي · PDF)',
    titleEn: 'WEG W80 AXgen Compact Axial-Flux Motors — Brochure (EN PDF)',
    series: 'W80 AXgen',
    descriptionAr:
      'البروشور الرسمي المباشر بصيغة PDF للمحرك المدمج W80 AXgen ذي التصميم الخفيف والكثافة العالية للقدرة وتوفير المساحة والطاقة.',
    descriptionEn:
      'Official English brochure PDF for compact axial-flux WEG W80 AXgen permanent magnet motors engineered for high power density and energy efficiency.',
    url: 'https://static.weg.net/medias/downloadcenter/hd0/hb8/WEG-WMO-W80_Axgen-50143348-brochure-english-web.pdf',
    formatLabel: 'PDF رسمي · EN · W80',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_w80_axgen_manual',
    brand: 'weg',
    category: 'selection',
    titleAr: 'دليل التركيب والتشغيل لمحركات WEG W80 AXgen (إنجليزي · PDF)',
    titleEn: 'WEG W80 AXgen Installation & Operation Manual (EN PDF)',
    series: 'W80 AXgen · مانول',
    descriptionAr:
      'الدليل الرسمي المباشر للتركيب والتشغيل والصيانة لمحركات W80 AXgen من خادم التحميل السريع لمصنع WEG.',
    descriptionEn:
      'Official English installation, operation, and maintenance manual PDF for WEG W80 AXgen motors hosted on WEG static CDN.',
    url: 'https://static.weg.net/medias/downloadcenter/hdc/h34/WEG-WMO-W80AXgen-50168900-en.pdf',
    formatLabel: 'PDF رسمي · مانول EN',
    archivedAt: '2026',
  },
  {
    id: 'cat_weg_plc300_50hz',
    brand: 'weg',
    category: 'selection',
    titleAr: 'دليل وحدات التحكم والأتمتة WEG PLC300 (شاشة HMI مدمجة · إنجليزي PDF)',
    titleEn: 'WEG PLC300 Programmable Logic Controller & HMI — User Manual (EN PDF)',
    series: 'PLC300 · أتمتة وتحكم',
    descriptionAr:
      'الدليل الرسمي المباشر لوحدة التحكم الصناعية PLC300 المدمجة مع شاشة HMI (Modbus RTU/TCP وCANopen) لتشغيل لوحات المضخات والآلات والخطوط الكهربائية.',
    descriptionEn:
      'Official English user manual PDF for WEG PLC300 integrated PLC/HMI controllers supporting Modbus RTU/TCP and CANopen automation panels.',
    url: 'https://static.weg.net/medias/downloadcenter/h3d/h40/WEG-PLC300-h3-10004642446-user-manual-en.pdf',
    formatLabel: 'PDF رسمي · أتمتة EN',
    archivedAt: '2026',
  },
];

// ========================================================================
// Verified Company & Brand Portfolio Overviews (Xylem/Lowara & WEG)
// ========================================================================
export const COMPANY_PORTFOLIOS: Record<'lowara' | 'weg', CompanyPortfolioOverview> = {
  lowara: {
    headline: 'منظومة Xylem (زايلم) العالمية وبرانداتها — مع تركيز خاص على Lowara',
    intro:
      'شركة Xylem الأمريكية هي إحدى أكبر الشركات العالمية المتخصصة في تكنولوجيا المياه، وتضم تحت مظلتها مجموعة من أقوى العلامات التجارية العالمية في الضخ، المعالجة، القياس، وإدارة الشبكات.',
    focusTitle: 'تركيز الوكالة الأساسي: مضخات ومحركات Lowara (50 Hz IEC)',
    focusText:
      'تغطي Lowara جميع احتياجات السوق اليمنية تقريباً بنظام 50 هرتز: المضخات الغاطسة للآبار بأقطار 4 و6 و8 و10 و12 هنش (e-GS، Z6، Z8، Z10، Z12)، المحركات الغاطسة المبردة بالماء أو الزيت (4OS، L4C، L6W، L8W، L10W، L12W)، مضخات رفع الضغط السطحية الرأسية والأفقية (e-SV، e-NSC، e-HM)، وأنظمة التحكم الذكية الموفرة للكهرباء (hydrovar X IE5 و ecocirc).',
    groups: [
      {
        title: 'المضخات وإدارة السوائل',
        summary: 'العلامات المتخصصة في ضخ المياه النظيفة، الآبار العميقة، الصرف الصحي، والتجفيف.',
        items: [
          {
            name: 'Lowara (لوارا)',
            detail:
              'العمود الفقري للوكالة: مضخات ستانلس ستيل سطحية (e-SV, e-NSC, e-HM)، غاطسة للآبار (4 حتى 12 هنش)، محركات غاطسة، وأنظمة hydrovar X.',
          },
          {
            name: 'Flygt (فلايجت)',
            detail:
              'ريادة عالمية في المضخات الغاطسة الثقيلة والخلاطات لمحطات الصرف الصحي، المياه العادمة، والمشاريع البلدية.',
          },
          {
            name: 'Goulds Water Technology',
            detail:
              'مضخات منزلية وزراعية وتجارية ومضخات آبار عميقة ومضخات صرف.',
          },
          {
            name: 'Godwin (جودوين)',
            detail:
              'مضخات تحضير ذاتي تعمل بالديزل أو الكهرباء لنزح المياه في الإنشاءات والمناجم والطوارئ.',
          },
          {
            name: 'Bell & Gossett',
            detail:
              'مضخات تدوير، مبادلات حرارية، وأنظمة التكييف المركزي HVAC والمباني التجارية.',
          },
        ],
      },
      {
        title: 'معالجة وتعقيم المياه',
        summary: 'حلول تنقية المياه وتعقيمها دون كيماويات للمحطات والمصانع والمستشفيات.',
        items: [
          {
            name: 'Wedeco (ويديكو)',
            detail: 'أنظمة تعقيم المياه بالأشعة فوق البنفسجية (UV) والأوزون الصديقة للبيئة.',
          },
          {
            name: 'Evoqua (إيفوكوا)',
            detail:
              'انضمت إلى Xylem عام 2023؛ حلول معالجة وترشيح المياه الصناعية ومحطات التحلية ومياه الصرف.',
          },
        ],
      },
      {
        title: 'القياس والتحكم والشبكات الذكية',
        summary: 'أجهزة قراءة الجودة والعدادات الذكية ومنصات إدارة شبكات المياه.',
        items: [
          {
            name: 'Sensus (سينسوس)',
            detail: 'عدادات المياه والطاقة الذكية وشبكات القراءة الآلية للمرافق.',
          },
          {
            name: 'YSI و WTW',
            detail:
              'أجهزة ومجسات دقيقة لقياس جودة المياه (الأكسجين المذاب، الحموضة، العكارة، الملوحة) مخبرياً وميدانياً.',
          },
        ],
      },
    ],
  },
  weg: {
    headline: 'منظومة مصنع WEG (ويج) العالمية وأقسام منتجاتها الرئيسية',
    intro:
      'شركة WEG البرازيلية العالمية تُعد من أكبر مصنّعي المحركات الكهربائية ومغيرات السرعة ومعدات الطاقة والتحكم الصناعي في العالم، وتتميز بتصنيع متكامل يغطي السلسلة الكهربائية الكاملة من التوليد حتى الحركة والتحكم.',
    focusTitle: 'تركيز الوكالة الأساسي: CFW500 ومحركات W22 / SSW900 (50 Hz IEC)',
    focusText:
      'أكثر خطوط WEG طلباً في السوق اليمنية بنظام 50 هرتز IEC: مغيرات السرعة CFW500 المزودة بنظام Pump Genius للمضخات والطاقة الشمسية والمنشآت، محركات W22 وW22 Prime عالية الكفاءة المقاومة للحرارة والغبار، وأجهزة البدء الناعم SSW900 لحماية المضخات والمحركات الكبيرة عند الإقلاع.',
    groups: [
      {
        title: 'المحركات الكهربائية وعلب التروس',
        summary: 'تشكيلة شاملة من القدرات الصغيرة حتى محركات الجهد المتوسط والعالي.',
        items: [
          {
            name: 'W22 و W22 Prime',
            detail:
              'محركات حثية من الحديد الزهر ثلاثية الطور (IEC 50 Hz) بكفاءات IE3 حتى IE5، مصممة للأجواء الحارة والخدمة الشاقة.',
          },
          {
            name: 'W51 HD و W80 AXgen و W23 Sync+',
            detail:
              'محركات الخدمة الشاقة، والمحرك المدمج الموفر للمساحة، ومحركات الكفاءة الفائقة IE5/IE6 للمشاريع الصناعية.',
          },
          {
            name: 'المحركات التجارية وعلب التروس',
            detail: 'محركات التكييف والتطبيقات المنزلية بالإضافة إلى وحدات التخفيض والتروس الصناعية.',
          },
        ],
      },
      {
        title: 'الأتمتة ومغيرات السرعة والتحكم',
        summary: 'التحكم الدقيق بسرعة المحركات وتوفير الكهرباء وحماية الشبكة.',
        items: [
          {
            name: 'CFW500',
            detail:
              'مغير السرعة الأبرز (0.18–132 kW): وحدات توسعة Plug-in، SoftPLC مدمج، وميزة Pump Genius لتشغيل المضخات المتعددة.',
          },
          {
            name: 'CFW100 / CFW320 / CFW11 / CFW900',
            detail: 'عائلة كاملة من مغيرات السرعة تغطي الأجهزة الصغيرة حتى الخطوط الصناعية العملاقة.',
          },
          {
            name: 'SSW900 (Soft-Starter)',
            detail:
              'بدء وإيقاف ناعم ذكي (10–1400 أمبير) مع By-pass مدمج وشاشة رسومية وحماية من المطرقة المائية.',
          },
          {
            name: 'لوحات التحكم والكونتاكتورات',
            detail: 'أجهزة PLC وشاشات HMI، كونتاكتورات، ريليهات حماية، ولوحات كهربائية صناعية متكاملة.',
          },
        ],
      },
      {
        title: 'الطاقة والمحولات والطلاءات الصناعية',
        summary: 'حلول البنية التحتية الكهربائية وتوليد وتوزيع الطاقة وحماية المعدات.',
        items: [
          {
            name: 'المولدات والتوربينات',
            detail: 'مولدات كهربائية (تزامنية وغير تزامنية) وتوربينات بخارية ومائية ومحطات طاقة.',
          },
          {
            name: 'المحولات والشبكات (T&D)',
            detail: 'محولات قدرة وتوزيع (زيتية وجافة) ومحطات فرعية جاهزة للربط بالشبكات.',
          },
          {
            name: 'الطلاءات والورنيشات العازلة',
            detail: 'دهانات صناعية مقاومة للتآكل والصدأ وورنيشات عزل كهربائي للف المحركات والمحولات.',
          },
        ],
      },
    ],
  },
};
