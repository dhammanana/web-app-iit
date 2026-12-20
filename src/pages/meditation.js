import Head from 'next/head';
import useTranslation from 'next-translate/useTranslation';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import MainLayoutSection from '../components/maincommonlayout/MainCommonLayoutSection';
import MeditationComponent from '../components/meditation/MeditationComponent';

export default function Meditation() {
  const { t } = useTranslation('meditation-page');

  return (
    <div className="skeleton">
      <Head>
        <title>{t('page_title')}</title>
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content={t('page_description')}
        />
      </Head>

      <div className="navbarCarouselWrapper contact">
        <Header />
      </div>

      <MainLayoutSection
        title={t('main_layout_title')}
        description={t('main_layout_description')}
        photo="/Meditate.png"
        backgroundImg="url(/Ellipse-7.svg)"
      // info="Are you looking for guidance for your mediation? IIT is willing to render a helping hand in your noble quest."
      />

      <MeditationComponent />

      <Footer />
    </div>
  );
}
