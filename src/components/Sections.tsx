import {
  CONTACT, featuredSolo, partnerProducts, roles, soloProducts, TEAM_URL, teamFact, teamProducts, type Product,
} from '../data';
import { Sunrise } from './Sunrise';

/** The empty box a section's particle shape is drawn into. */
const Stage = ({ className = '' }: { className?: string }) => (
  <div data-stage className={`stage ${className}`} aria-hidden="true" />
);

/** The product name is the link; its ::after stretches over the whole entry. */
function ProductName({ product }: { product: Product }) {
  const name = product.ltr ? <bdi dir="ltr">{product.title}</bdi> : product.title;
  return <h3 className="name">{product.href ? <a href={product.href}>{name}</a> : name}</h3>;
}

/** Live products show where they live; the rest say why there is nothing to open. */
function Whereabouts({ product }: { product: Product }) {
  if (!product.domain) return <p className="where">{product.status}</p>;
  return (
    <p className="where is-live">
      <bdi dir="ltr">{product.domain}</bdi>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M10 10 2.5 2.5M2.5 8.5v-6h6" /></svg>
    </p>
  );
}

function Entry({ product, className = '', ...rest }: { product: Product; className?: string } & React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li className={`entry ${className}`} {...rest}>
      <ProductName product={product} />
      <p className="desc">{product.description}</p>
      <Whereabouts product={product} />
    </li>
  );
}

function Actions() {
  return (
    <div className="actions">
      <a href={CONTACT.email} className="btn">راسلني</a>
      <a href={CONTACT.linkedin} rel="me">LinkedIn</a>
      <a href={CONTACT.x} rel="me">X</a>
      <a href={CONTACT.github} rel="me">GitHub</a>
    </div>
  );
}

export function Hero() {
  return (
    <section data-scene className="hero">
      <Stage />
      <div className="wrap">
        <h1>سعد الرفاعي</h1>
        <p className="hero-lead">
          <span>مدير منتجات وشريك مؤسس في نقوة.</span>{' '}
          <span>أحل المشكلات بمنتجات تحقق إيرادات.</span>
        </p>
        <div className="hero-foot">
          <Actions />
          <p>جدة، السعودية</p>
        </div>
      </div>
    </section>
  );
}

export function PartnerProducts() {
  return (
    <section id="products" data-scene className="partners">
      <div className="wrap">
        <h2>منتجات مع شركاء</h2>
        <p className="intro">شاركت في تأسيس نقوة وأدير منتجاتها. نساعد المستثمرين والجهات على تحقيق التوافق الشرعي.</p>
        <p className="claim">بتحليل سلوك المستخدمين، رفعنا مبالغ التطهير لتصل إلى مليون ريال خلال 9&nbsp;أسابيع</p>
        <Stage />
        <ul className="trio">
          {partnerProducts.map(p => <Entry key={p.title} product={p} />)}
        </ul>
      </div>
    </section>
  );
}

export function TeamProducts({ onFocusProduct }: { onFocusProduct: (index: number) => void }) {
  return (
    <section data-scene className="team">
      <div className="wrap">
        <div className="team-main">
          <h2>منتجات مع فريقي</h2>
          <p className="intro">أدير المنتجات الرقمية والفريق التقني في مجمع وادي جدة للابتكار. نبني لرواد الأعمال والقطاع.</p>
          <p className="fact">{teamFact}</p>
          <a href={TEAM_URL} className="btn is-quiet team-link">اكتشف الفريق</a>
          {/* Each product owns one node of the particle hub, which lights up with it. */}
          <ul className="index">
            {teamProducts.map((p, i) => (
              <Entry
                key={p.title}
                product={p}
                className={p.href ? '' : 'is-internal'}
                onPointerEnter={() => onFocusProduct(i)}
                onPointerLeave={() => onFocusProduct(-1)}
                onFocus={() => onFocusProduct(i)}
                onBlur={() => onFocusProduct(-1)}
              />
            ))}
          </ul>
        </div>
        <div className="team-side"><Stage /></div>
      </div>
    </section>
  );
}

export function SoloProducts() {
  return (
    <section data-scene className="solo">
      <div className="wrap">
        <h2>منتجات بنيتها</h2>
        <Stage />
        <ul className="solo-list">
          {/* Launched products share one size; the one still in private use stays smaller. */}
          {[featuredSolo, ...soloProducts].map(p => <Entry key={p.title} product={p} className={p.href ? 'is-launched' : ''} />)}
        </ul>
      </div>
    </section>
  );
}

export function Career() {
  return (
    <section id="orgs" data-scene className="career">
      <div className="wrap">
        <div className="career-side">
          <h2>مسيرتي</h2>
          <Stage />
        </div>
        <ol className="roles">
          {roles.map(r => (
            <li key={`${r.title}-${r.org}`} className={r.current ? 'is-current' : ''}>
              <h3 className="name">{r.title}</h3>
              <p className="org">{r.org}{r.place && `، ${r.place}`}</p>
              <p className="period">{r.period}</p>
              {r.description && <p className="desc">{r.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact({ paused }: { paused: boolean }) {
  return (
    <section id="contact" data-scene className="contact">
      <Sunrise paused={paused} />
      <div className="wrap">
        <h2>لديك فكرة؟ لنطلقها.</h2>
        <p className="intro">نسولف سوا عن المنتجات والذكاء الاصطناعي وبناء مستقبل رائع.</p>
        <Actions />
      </div>
    </section>
  );
}
