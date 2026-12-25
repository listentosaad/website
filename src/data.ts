// All page copy lives here so text edits never touch layout code.

export const CONTACT = {
  email: 'mailto:saad@alrefaai.com',
  x: 'https://x.com/ListenToSaad',
  linkedin: 'https://www.linkedin.com/in/alrefaai/',
  github: 'https://github.com/listentosaad',
};

export interface Product {
  /** Shown as the link text for live products. */
  domain?: string;
  /** Shown instead of a domain when there is nothing public to open. */
  status?: string;
  title: string;
  description: string;
  href?: string;
  /** Latin titles render left-to-right but stay aligned right. */
  ltr?: boolean;
}

export const partnerProducts: Product[] = [
  {
    domain: 'trynaqua.com',
    title: 'حاسبة التطهير',
    description: 'احسب تطهير أسهمك السعودية بناء على بيانات موثوقة. ',
    href: 'https://trynaqua.com',
  },
  {
    domain: 'api.trynaqua.com',
    title: 'Naqua API',
    description: 'واجهة برمجية تتيح للمطورين والجهات دمج حساب تطهير الأسهم في منتجاتهم.',
    href: 'https://api.trynaqua.com/',
    ltr: true,
  },
  {
    status: 'منتج خاص',
    title: 'المتتبع',
    description: 'متابعة جميع أسهمك في صفحة واحدة.',
  },
];

export const teamProducts: Product[] = [
  {
    domain: 'wjihub.com',
    title: 'موقع WJIHub',
    description: 'الموقع الرئيسي لمجمع وادي جدة للابتكار، التابع لشركة وادي جدة، الذراع الاستثماري لجامعة الملك عبدالعزيز.',
    href: 'https://wjihub.com',
  },
  {
    domain: 'jobs.wjihub.com',
    title: 'منصة التوظيف',
    description: 'تربط الشركات الناشئة بالباحثين عن فرص تدريب وتوظيف تعزز مساراتهم المهنية.',
    href: 'https://jobs.wjihub.com',
  },
  {
    domain: 'booking.wjihub.com',
    title: 'منصة حجز القاعات',
    description: 'منصة لحجز قاعات الاجتماعات للموظفين والشركات والزوار.',
    href: 'https://booking.wjihub.com/',
  },
  {
    domain: 'wjihub.com/incubator',
    title: 'منتج الحاضنة',
    description: 'متابعة الشركات في حاضنة وادي جدة والربط مع المستشارين مع غرفة بيانات مخصصة لكل شركة، ومتابعة الدفعات المالية وإدارة الشركات لميزانياتها.',
    href: 'https://wjihub.com/incubator',
  },
  {
    domain: 'events.wjihub.com',
    title: 'منصة حجز قاعات الفعاليات',
    description: 'لحجز قاعات الفعاليات، مع أتمتة عمليات الحجز وتسهيلها للعملاء بدلًا من حجزها يدويًا بمحادثة واتساب.',
    href: 'https://events.wjihub.com/',
  },
  {
    domain: 'leadership.wjihub.com',
    title: 'مقياس المؤسس',
    description: 'تقييم ذاتي عربي مبني على IPIP-NEO، يساعد المؤسس على فهم نمطه القيادي ومجالات تأثيره.',
    href: 'https://leadership.wjihub.com',
  },
  {
    status: 'منتج داخلي',
    title: 'منصة «تم»',
    description: 'منصة لإدارة مهام الفريق ومشاريعه، ومتابعة الحضور والأهداف وتقييم الأداء، وتدعم الربط مع أدوات الذكاء الاصطناعي.',
  },
  {
    status: 'نسخة تجريبية داخلية',
    title: 'وكيل واتساب «وجيه»',
    description: 'دعم فني للمستفيدين مدعوم بالذكاء الاصطناعي',
  },
];

export const TEAM_URL = 'https://wjihub.com/team';
export const teamFact = 'محفظة من 18 منتجًا، وفريق من 12 عضوًا.';

export const featuredSolo: Product = {
  domain: 'founder-path.com',
  title: 'مسار المؤسس',
  description: 'خطة تعلّم منهجية لبناء شركتك الناشئة من محتوى Y\u00A0Combinator، دون تسجيل دخول، بحفظ تلقائي لتقدمك في المتصفح.',
  href: 'https://founder-path.com',
};

export const soloProducts: Product[] = [
  {
    domain: 'kunnash.alrefaai.com',
    title: 'كُنّاش',
    description: 'التطبيق الأكثر بدهية لمتابعة مهامك اليومية، يرتبط بـ Claude دون رسوم إضافية.',
    href: 'https://kunnash.alrefaai.com/',
  },
  {
    status: 'تطبيق Mac، استخدام شخصي، يُطلق للجمهور قريبًا',
    title: 'نسق',
    description: 'محرر عربي لملفات ماركداون، بتجربة كتابة عربية أفضل.',
  },
];

export interface Role {
  period: string;
  /** Current roles get the accent colour on their date. */
  current?: boolean;
  title: string;
  org: string;
  place?: string;
  description?: string;
}

export const roles: Role[] = [
  {
    period: '2025 حتى الآن',
    current: true,
    title: 'شريك مؤسس ومدير المنتجات',
    org: 'نقوة',
    description: 'إدارة الفريق والمنتجات والتسويق، وتنمية الإيرادات وقاعدة المستخدمين.',
  },
  {
    period: 'منذ يونيو 2026',
    current: true,
    title: 'مدير منتجات',
    org: 'مجمع وادي جدة للابتكار',
  },
  {
    period: 'يناير – يونيو 2026',
    place: 'جدة',
    title: 'برامج ريادة الأعمال',
    org: 'مجمع وادي جدة للابتكار',
    description: 'عضو في فريق تصميم الحاضنة، ومقيّم للشركات الناشئة، ومرشد في هاكاثون Jeddah AI بالتعاون مع Replit وCXSeed.',
  },
  {
    period: 'يونيو – أغسطس 2025',
    place: 'جدة',
    title: 'متدرب تطوير الأعمال',
    org: 'شركة الريادة الاجتماعية',
  },
  {
    period: 'يونيو – أغسطس 2025',
    title: 'متدرب نمو المنتج',
    org: 'تطبيق نديم',
  },
];

/** Header links and the scene indexes during which each one is highlighted. */
export const navLinks = [
  { label: 'المنتجات', href: '#products', scenes: [1, 2, 3] },
  { label: 'مسيرتي', href: '#orgs', scenes: [4] },
  { label: 'المدونة', href: 'https://blog.alrefaai.com/', scenes: [] },
];

// ---------- Footer ----------

export interface FooterLink {
  label: string;
  href: string;
  /** Latin labels render left-to-right inside the RTL column. */
  ltr?: boolean;
}

export const footerNote = '© 2026، كل الحقوق محفوظة عند اللي يحفظون الحقوق';

export const footerLinks: FooterLink[] = [...navLinks.map(({ label, href }) => ({ label, href })), { label: 'تواصل', href: '#contact' }];
