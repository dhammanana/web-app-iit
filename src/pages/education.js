import Head from 'next/head';
import Link from 'next/link';
import useTranslation from 'next-translate/useTranslation';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import Slider from '../components/slider/slider';
import OurFocusCardComponent from '../components/ourFocusCardComponent/ourFocusCardComponent';
import Reveal from '../components/ui/Reveal';
import styles from '../components/education/Programs.module.css';
import lecturesStyles from '../styles/education.module.css';
import React, { useRef } from 'react';
import fs from 'fs/promises'; // For async file operations
import {
  FiBookOpen,
  FiShield,
  FiFeather,
  FiGlobe,
  FiSun,
  FiHeart,
  FiArrowRight,
  FiAward,
  FiLayers,
} from 'react-icons/fi';

const STUDY_AREAS = [
  { label: 'Theravada & Abhidhamma', icon: FiBookOpen },
  { label: 'Vinaya Studies', icon: FiShield },
  { label: 'Suttanta Studies', icon: FiFeather },
  { label: 'Pāli & Languages', icon: FiGlobe },
  { label: 'Meditation', icon: FiSun },
  { label: 'Monastic Practice', icon: FiHeart },
];

export default function Education({ dhammaLectures }) {
  // Create an array for card components to view in card slider
  const cards = dhammaLectures.map((data, index) => {
    return <OurFocusCardComponent key={index} cardData={data} />;
  });

  // Reference to the Slider component
  const sliderRef = useRef();

  const slideLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.slideLeft();
    }
  };

  const slideRight = () => {
    if (sliderRef.current) {
      sliderRef.current.slideRight();
    }
  };

  const { t } = useTranslation('education-page');

  return (
    <div className="skeleton">
      <Head>
        <title>{t('page_title')}</title>
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={t('page_description')} />
      </Head>

      <div className="navbarCarouselWrapper contact">
        <Header />
      </div>

      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroInner}>
            <div>
              <span className={styles.heroEyebrow}>International Institute of Theravada</span>
              <h1 className={styles.heroTitle}>
                {t('main_layout_title')} <span>at IIT</span>
              </h1>
              <p className={styles.heroLead}>{t('main_layout_description')}</p>
              <div className={styles.heroActions}>
                <Link href="/education/nissayamuttaka">
                  <a className={`${styles.btn} ${styles.btnGold}`}>
                    Explore the Nissayamuttaka Course <FiArrowRight />
                  </a>
                </Link>
                <Link href="/nmcmain">
                  <a className={`${styles.btn} ${styles.btnLight}`}>Apply</a>
                </Link>
              </div>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>3</div>
                  <div className={styles.heroStatLabel}>Programmes</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>6</div>
                  <div className={styles.heroStatLabel}>Year foundation</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>56</div>
                  <div className={styles.heroStatLabel}>Courses</div>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <div className={styles.heroArtRing}>
                <img src="/DhammaChakra.svg" alt="Dhamma wheel" />
                <span className={styles.heroArtBadge}>Education</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- University-style programme catalogue ---------------- */}
      <div className={styles.hub}>
        <section className={styles.section}>
          <div className={styles.container}>
            <Reveal className={styles.head}>
              <span className={styles.eyebrow}>Programmes offered</span>
              <h2 className={styles.title}>A complete path of monastic education</h2>
              <p className={styles.lead}>
                Three programmes, one purpose — forming monks who can study, practise and protect
                the Dhamma-Vinaya for themselves and for others, with the highest erudition.
              </p>
            </Reveal>

            <Reveal className={styles.grid}>
              {/* Featured NMC */}
              <div className={styles.feature}>
                <span className={styles.featureTag}>Flagship programme · NmC</span>
                <h3 className={styles.featureTitle}>
                  Nissayamuttaka <span>Course</span>
                </h3>
                <p className={styles.featureDesc}>
                  A six-year foundation in Dhamma-Vinaya that prepares a monk to live independently
                  of a teacher — combining scripture, formal Vinaya acts, systematic meditation and
                  practical monastic skills.
                </p>
                <div className={styles.featureStats}>
                  <div className={styles.featureStat}>
                    <div className={styles.featureStatNum}>6</div>
                    <div className={styles.featureStatLabel}>Years</div>
                  </div>
                  <div className={styles.featureStat}>
                    <div className={styles.featureStatNum}>168</div>
                    <div className={styles.featureStatLabel}>Academic credits</div>
                  </div>
                  <div className={styles.featureStat}>
                    <div className={styles.featureStatNum}>256</div>
                    <div className={styles.featureStatLabel}>Total credits</div>
                  </div>
                </div>
                <div className={styles.featureActions}>
                  <Link href="/education/nissayamuttaka">
                    <a className={`${styles.btn} ${styles.btnGold}`}>
                      Explore full curriculum <FiArrowRight />
                    </a>
                  </Link>
                  <Link href="/nmcmain">
                    <a className={`${styles.btn} ${styles.btnLight}`}>Apply</a>
                  </Link>
                </div>
              </div>

              {/* Side programmes */}
              <div className={styles.side}>
                <div className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.cardTag}>Advanced · PuC</span>
                    <span className={styles.cardIcon}>
                      <FiAward />
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>Parisupaṭṭhāpaka</h3>
                  <p className={styles.cardDesc}>
                    Advanced training for monks who aspire to mentor others as preceptor or teacher,
                    completed with a 20,000-word thesis.
                  </p>
                  <div className={styles.cardMeta}>
                    <span className={styles.metaPill}>3 years</span>
                    <span className={styles.metaPill}>Thesis</span>
                  </div>
                </div>

                <div className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.cardTag}>Research · BstC</span>
                    <span className={styles.cardIcon}>
                      <FiLayers />
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>Bahussuta</h3>
                  <p className={styles.cardDesc}>
                    Advanced scriptural and research-based studies in the canonical and
                    post-canonical literature, following ancient methods of interpretation.
                  </p>
                  <div className={styles.cardMeta}>
                    <span className={styles.metaPill}>Varies by specialization</span>
                    <span className={styles.metaPill}>Research</span>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal className={styles.standalone}>
              <div>
                <h3>Standalone certificate courses</h3>
                <p>
                  In addition to the core programmes, IIT offers standalone certificate courses in
                  Dhamma and Vinaya to broaden students&apos; knowledge. These courses are yet to be
                  designed by the institute.
                </p>
              </div>
            </Reveal>

            <Reveal className={styles.fieldsBlock}>
              <span className={styles.eyebrow}>Fields of study</span>
              <h2 className={styles.title} style={{ marginBottom: 18 }}>
                What you will study
              </h2>
              <div className={styles.subjectStrip}>
                {STUDY_AREAS.map((a) => {
                  const Icon = a.icon;
                  return (
                    <span className={styles.subjectChip} key={a.label}>
                      <Icon /> {a.label}
                    </span>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* ---------------- Dhamma lectures ---------------- */}
      <div className={lecturesStyles.rootContainer}>
        <div className={lecturesStyles.ourFocusContainer}>
          <div className={lecturesStyles.ourFocusInnerContainer}>
            <div className={lecturesStyles.ourFocusHeader}></div>
            <div className={lecturesStyles.ourFocusSubHeader}>
              <div className={lecturesStyles.subHeaderText}>
                {t('dhamma_lectures_and_sermons')}
              </div>
              <div className={lecturesStyles.sliderButtonContainer}>
                <div className={lecturesStyles.sliderButton} onClick={slideRight}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    className={`bi bi-chevron-left ${lecturesStyles.buttonLeftImage}`}
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"
                    />
                  </svg>
                </div>
                <div className={lecturesStyles.sliderButton} onClick={slideLeft}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    className={`bi bi-chevron-right ${lecturesStyles.buttonRightImage}`}
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div className={lecturesStyles.focusCards}>
            <Slider cardInfo={cards} ref={sliderRef} />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export async function getServerSideProps(context) {
  let dhammaLectures = [];

  // Helper function to log errors to /tmp/error.log
  const logError = async (message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `${timestamp} - ${message}\n`;
    try {
      await fs.appendFile('/tmp/error.log', logMessage);
    } catch (fsError) {
      console.error(`Failed to write to /tmp/error.log: ${fsError.message}`);
    }
  };

  try {
    // Fetch Dhamma Lectures
    const response = await fetch(`${process.env.API_BASE_URL}/api/dhamma-lectures?lang=${context.locale}`);
    if (!response.ok) {
      const errorMsg = `Failed to fetch dhamma lectures: ${response.status}`;
      await logError(errorMsg);
      console.error(errorMsg);
      return {
        props: {
          dhammaLectures: [], // Return empty array on failure
        },
      };
    }
    dhammaLectures = (await response.json()).reverse();
  } catch (error) {
    // Catch unexpected errors (e.g., network issues, JSON parsing errors)
    const errorMsg = `Unexpected error in getServerSideProps: ${error.message}`;
    await logError(errorMsg);
    console.error(errorMsg);
    return {
      props: {
        dhammaLectures: [], // Return empty array on failure
      },
    };
  }

  return {
    props: {
      dhammaLectures,
    },
  };
}
