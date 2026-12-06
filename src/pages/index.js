import Head from 'next/head';
import useTranslation from 'next-translate/useTranslation';
import CustomCarousel from '../components/carousel/CustomCarousel';
import CardDeckComponent from '../components/carddeck/CardDeckComponent';
import Header from '../components/header/Header';
import NewsAndEventsComponent from '../components/newsandevents/NewsAndEventsComponent';
import Footer from '../components/footer/Footer';
import Testimonials from '../components/testimonials/Testimonials';
import GeneralFAQ from '../components/generalfaq/GeneralFAQ';
import Reveal from '../components/ui/Reveal';
import fs from 'fs/promises';

export default function Home({ faqs, testimonials, newsAndEvents }) {
  const { t } = useTranslation('home-page');
  return (
    <div style={{ background: '#faf8f3', overflowX: 'clip' }}>
      <Head>
        <title>{t('page_title')}</title>
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={t('page_description')} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap" rel="stylesheet" />
      </Head>

      <div className="navbarCarouselWrapper">
        <Header />
        <CustomCarousel />
      </div>

      <main>
        <CardDeckComponent />

        <Reveal>
          <section style={{ padding: '20px 0 10px' }}>
            <div className="peace-container peace-center">
              <span className="peace-eyebrow">☸ Sabbe sattā sukhitattā</span>
              <p style={{ fontFamily: 'Playfair Display,Georgia,serif', fontSize: 'clamp(22px,3vw,32px)', fontStyle: 'italic', color: '#4f4437', lineHeight: 1.6, maxWidth: 760, margin: '0 auto' }}>
                “May all beings be happy — through wisdom, compassion and mindful living.”
              </p>
            </div>
          </section>
        </Reveal>

        <NewsAndEventsComponent newsAndEvents={newsAndEvents} />
        <Testimonials testimonials={testimonials} />
        <GeneralFAQ faqs={faqs} />

        <Reveal>
          <section style={{ padding: '0 24px 110px' }}>
            <div style={{ maxWidth: 1140, margin: '0 auto', background: 'linear-gradient(135deg,#2e2a24 0%,#5a4416 100%)', borderRadius: 32, padding: 'clamp(40px,6vw,72px)', display: 'grid', gridTemplateColumns: '1.2fr .8fr', gap: 32, alignItems: 'center', position: 'relative', overflow: 'hidden' }} className="cta-grid">
              <div style={{ position: 'relative', zIndex: 1 }}>
                <span className="peace-eyebrow">Join our mission</span>
                <h2 className="peace-h2" style={{ color: '#fff' }}>Help preserve & share the Dhamma</h2>
                <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 17, lineHeight: 1.8, marginBottom: 28, maxWidth: 480 }}>Your support builds classrooms, shelters monks, prints books and brings meditation to thousands.</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <a href="/howtosupport" className="peace-btn peace-btn-gold">How to support →</a>
                  <a href="/contactus" className="peace-btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', border: '1px solid rgba(255,255,255,.2)' }}>Contact us</a>
                </div>
              </div>
              <div style={{ fontSize: 160, textAlign: 'center', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.3))', animation: 'peace-float 6s ease-in-out infinite' }}>🪷</div>
              <div className="peace-blob" style={{ width: 400, height: 400, background: '#e9d9ae', opacity: .18, top: -150, right: -100 }} />
            </div>
          </section>
        </Reveal>
      </main>
      <Footer />
      <style jsx global>{`@media(max-width:860px){.cta-grid{grid-template-columns:1fr !important;text-align:center}.cta-grid>div:first-child{display:flex;flex-direction:column;align-items:center}}`}</style>
    </div>
  );
}

export async function getServerSideProps(context) {
  let faqs = [];
  let testimonials = [];
  let newsAndEvents = [];
  const logError = async (message) => {
    try { await fs.appendFile('/tmp/error.log', `${new Date().toISOString()} - ${message}\n`); } catch {}
  };
  try {
    const [r1, r2, r3] = await Promise.allSettled([
      fetch(`${process.env.API_BASE_URL}/api/general-faqs?lang=${context.locale}`).then(r => r.json()),
      fetch(`${process.env.API_BASE_URL}/api/testimonials?lang=${context.locale}`).then(r => r.json()),
      fetch(`${process.env.API_BASE_URL}/api/news-and-events?lang=${context.locale}`).then(r => r.json()),
    ]);
    if (r1.status === 'fulfilled') faqs = r1.value;
    if (r2.status === 'fulfilled') testimonials = r2.value;
    if (r3.status === 'fulfilled') newsAndEvents = r3.value;
  } catch (error) { await logError(`index SSP: ${error.message}`); }
  return { props: { faqs, testimonials, newsAndEvents } };
}
