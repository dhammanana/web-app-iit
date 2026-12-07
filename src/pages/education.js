import Head from 'next/head';
import Link from 'next/link';
import useTranslation from 'next-translate/useTranslation';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import MainLayoutSection from '../components/maincommonlayout/MainCommonLayoutSection';
import Slider from '../components/slider/slider';
import OurFocusCardComponent from '../components/ourFocusCardComponent/ourFocusCardComponent';
import Reveal from '../components/ui/Reveal';
import styles from '../components/education/Programs.module.css';
import lecturesStyles from '../styles/education.module.css';
import React, { useRef } from 'react';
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

export default function Education({ latestCourses = [] }) {
  const { t } = useTranslation('education-page');

  // Create an array for card components to view in card slider
  const cards = latestCourses.map((course, index) => {
    const details = [
      course.channel,
      Number(course.videoCount) > 0 ? `${course.videoCount} ${t('lessons')}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <OurFocusCardComponent
        key={course.id || course.playlistId || index}
        cardData={{
          image: course.thumbnail,
          title: course.title,
          body: details,
          href: `/education/courses?course=${encodeURIComponent(course.playlistId)}`,
        }}
      />
    );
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

      <MainLayoutSection
        title={t('main_layout_title')}
        description={t('main_layout_description')}
        photo="/EducationSangha.png"
        backgroundImg="url(/Ellipse-6.svg)"
      />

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
              <Link href="/education/courses">
                <a className={lecturesStyles.browseCourses}>
                  {t('browse_courses')} <FiArrowRight />
                </a>
              </Link>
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
  try {
    const { getCourses } = await import('../models/db');
    const courses = await getCourses(context.locale);
    const latestCourses = [...courses]
      .sort((a, b) => {
        const orderDifference =
          (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0);
        if (orderDifference !== 0) return orderDifference;
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      })
      .slice(0, 6);

    return {
      props: {
        latestCourses,
      },
    };
  } catch (error) {
    console.error('Failed to load latest courses:', error.message);
    return {
      props: {
        latestCourses: [],
      },
    };
  }
}
