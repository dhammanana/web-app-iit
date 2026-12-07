import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../../components/header/Header';
import Footer from '../../components/footer/Footer';
import Reveal from '../../components/ui/Reveal';
import styles from '../../components/education/Courses.module.css';
import {
  FiSearch,
  FiPlay,
  FiArrowRight,
  FiX,
  FiVideo,
  FiExternalLink,
  FiBookOpen,
  FiLayers,
  FiGlobe,
  FiChevronDown,
  FiClock,
  FiAlertCircle,
  FiList,
  FiRefreshCw,
} from 'react-icons/fi';
import { FaYoutube } from 'react-icons/fa';

const LANGUAGE_META = {
  'en-US': { label: 'English', short: 'EN' },
  'si-LK': { label: 'සිංහල', short: 'SI' },
};

const thumbnailFor = (course) => course.thumbnail || '';

const playlistUrl = (course) => `https://www.youtube.com/playlist?list=${course.playlistId}`;

const plainText = (value) =>
  String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

export default function CoursesPage({ courses }) {
  const { t } = useTranslation('courses-page');
  const router = useRouter();
  const [activeLang, setActiveLang] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [lessonsOpen, setLessonsOpen] = useState(true);
  const [videoState, setVideoState] = useState({ status: 'idle', videos: [], error: '' });
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [videoRetry, setVideoRetry] = useState(0);
  const videoCache = useRef({});
  const playerRef = useRef(null);

  useEffect(() => {
    if (!selected) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  useEffect(() => {
    const playlistId = router.query.course;
    if (!playlistId || typeof playlistId !== 'string') return;
    const course = courses.find((item) => item.playlistId === playlistId);
    if (course) setSelected(course);
  }, [router.query.course, courses]);

  useEffect(() => {
    if (!selected) {
      setVideoState({ status: 'idle', videos: [], error: '' });
      setActiveVideoId(null);
      return undefined;
    }

    setActiveVideoId(null);
    setLessonsOpen(true);

    const cached = videoCache.current[selected.playlistId];
    if (cached) {
      setVideoState({ status: 'ready', videos: cached, error: '' });
      return undefined;
    }

    let cancelled = false;
    setVideoState({ status: 'loading', videos: [], error: '' });

    fetch(`/api/courses/${encodeURIComponent(selected.playlistId)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load playlist videos');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        const videos = Array.isArray(data.videos) ? data.videos : [];
        videoCache.current[selected.playlistId] = videos;
        setVideoState({ status: 'ready', videos, error: '' });
      })
      .catch((error) => {
        if (cancelled) return;
        setVideoState({ status: 'error', videos: [], error: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, [selected, videoRetry]);

  const retryVideos = () => {
    if (!selected) return;
    delete videoCache.current[selected.playlistId];
    setVideoRetry((value) => value + 1);
  };

  const playVideo = (videoId) => {
    setActiveVideoId(videoId);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const stats = useMemo(() => {
    const languages = new Set(courses.map((course) => course.lang).filter(Boolean));
    const lessons = courses.reduce((total, course) => total + (Number(course.videoCount) || 0), 0);
    return {
      courses: courses.length,
      lessons,
      languages: languages.size,
    };
  }, [courses]);

  const tabs = [
    { key: 'all', label: t('all_courses'), count: courses.length },
    {
      key: 'en-US',
      label: t('english'),
      count: courses.filter((course) => course.lang === 'en-US').length,
    },
    {
      key: 'si-LK',
      label: t('sinhala'),
      count: courses.filter((course) => course.lang === 'si-LK').length,
    },
  ];

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (activeLang !== 'all' && course.lang !== activeLang) return false;
      if (!term) return true;
      return `${course.title} ${course.channel} ${course.category}`
        .toLowerCase()
        .includes(term);
    });
  }, [courses, activeLang, query]);

  const playerSrc = selected
    ? activeVideoId
      ? `https://www.youtube-nocookie.com/embed/${activeVideoId}?list=${selected.playlistId}&rel=0&autoplay=1`
      : `https://www.youtube-nocookie.com/embed/videoseries?list=${selected.playlistId}&rel=0`
    : '';

  const openCourse = (course) => setSelected(course);

  return (
    <div className={styles.page}>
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
              <div className={styles.crumbs}>
                <Link href="/education">{t('breadcrumb_education')}</Link>
                <span>/</span>
                <span>{t('breadcrumb_courses')}</span>
              </div>
              <span className={styles.heroEyebrow}>{t('hero_eyebrow')}</span>
              <h1 className={styles.heroTitle}>
                {t('hero_title')} <span>{t('hero_title_highlight')}</span>
              </h1>
              <p className={styles.heroLead}>{t('hero_lead')}</p>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{stats.courses}</div>
                  <div className={styles.heroStatLabel}>{t('stat_courses')}</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{stats.lessons}</div>
                  <div className={styles.heroStatLabel}>{t('stat_lessons')}</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{stats.languages}</div>
                  <div className={styles.heroStatLabel}>{t('stat_languages')}</div>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <div className={styles.heroArtRing}>
                <span className={styles.heroPlay}>
                  <FiPlay />
                </span>
                <span className={styles.heroArtBadge}>{t('breadcrumb_courses')}</span>
              </div>
              <span className={`${styles.heroOrbit} ${styles.heroOrbitOne}`} />
              <span className={`${styles.heroOrbit} ${styles.heroOrbitTwo}`} />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.library}>
        <div className={styles.container}>
          <Reveal className={styles.libraryHead}>
            <div>
              <span className={styles.eyebrow}>{t('hero_eyebrow')}</span>
              <h2 className={styles.title}>{t('library_title')}</h2>
              <p className={styles.lead}>{t('library_lead')}</p>
            </div>
          </Reveal>

          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist" aria-label={t('hero_eyebrow')}>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeLang === tab.key}
                  className={`${styles.tab} ${activeLang === tab.key ? styles.tabActive : ''}`}
                  onClick={() => setActiveLang(tab.key)}
                >
                  {tab.label}
                  <span className={styles.tabCount}>{tab.count}</span>
                </button>
              ))}
            </div>
            <label className={styles.search}>
              <FiSearch aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('search_placeholder')}
                aria-label={t('search_placeholder')}
              />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>
                <FiSearch />
              </span>
              <h3>{t('no_results')}</h3>
              <p>{t('no_results_hint')}</p>
            </div>
          ) : (
            <div className={styles.grid}>
              {filtered.map((course, index) => {
                const meta = LANGUAGE_META[course.lang] || LANGUAGE_META['en-US'];
                const description = plainText(course.description);
                return (
                  <Reveal
                    key={course.id || course.playlistId}
                    delay={Math.min(index, 8) * 45}
                    className={styles.cardReveal}
                  >
                    <article
                      className={styles.card}
                      role="button"
                      tabIndex={0}
                      onClick={() => openCourse(course)}
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openCourse(course);
                        }
                      }}
                      aria-label={`${course.title} — ${t('open_course')}`}
                    >
                      <div className={styles.thumb}>
                        {thumbnailFor(course) ? (
                          <img
                            src={thumbnailFor(course)}
                            alt={course.title}
                            loading="lazy"
                          />
                        ) : (
                          <span className={styles.thumbFallback}>
                            <FiVideo />
                          </span>
                        )}
                        <span className={styles.playButton}>
                          <FiPlay />
                        </span>
                        <span className={styles.langBadge}>{meta.label}</span>
                        {Number(course.videoCount) > 0 && (
                          <span className={styles.lessonBadge}>
                            {course.videoCount} {t('lessons')}
                          </span>
                        )}
                      </div>
                      <div className={styles.cardBody}>
                        <span className={styles.channel}>{course.channel || 'IIT'}</span>
                        <h3 className={styles.cardTitle}>{course.title}</h3>
                        {description ? (
                          <p className={styles.cardDesc}>{description}</p>
                        ) : (
                          <p className={styles.cardDesc}>
                            {course.category
                              ? course.category
                              : `${meta.label} · ${course.videoCount || 0} ${t('lessons')}`}
                          </p>
                        )}
                        <div className={styles.cardFooter}>
                          <span className={styles.openLink}>
                            {t('open_course')} <FiArrowRight />
                          </span>
                          <a
                            className={styles.youtubeLink}
                            href={playlistUrl(course)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            aria-label={t('watch_youtube')}
                            title={t('watch_youtube')}
                          >
                            <FaYoutube />
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}

          <div className={styles.backRow}>
            <Link href="/education">
              <a className={styles.backLink}>
                <FiArrowRight className={styles.backArrow} /> {t('back_to_education')}
              </a>
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.highlights}>
        <div className={styles.container}>
          <div className={styles.highlightGrid}>
            <div className={styles.highlight}>
              <span className={styles.highlightIcon}>
                <FiBookOpen />
              </span>
              <h3>{t('highlight_study_title')}</h3>
              <p>{t('highlight_study_body')}</p>
            </div>
            <div className={styles.highlight}>
              <span className={styles.highlightIcon}>
                <FiLayers />
              </span>
              <h3>{t('highlight_organised_title')}</h3>
              <p>{t('highlight_organised_body')}</p>
            </div>
            <div className={styles.highlight}>
              <span className={styles.highlightIcon}>
                <FiGlobe />
              </span>
              <h3>{t('highlight_languages_title')}</h3>
              <p>{t('highlight_languages_body')}</p>
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className={styles.modalClose}
              onClick={() => setSelected(null)}
              aria-label={t('close')}
            >
              <FiX />
            </button>
            <div className={styles.modalHeader}>
              <span className={styles.channel}>{selected.channel || 'IIT'}</span>
              <h2>{selected.title}</h2>
              <div className={styles.modalMeta}>
                <span className={styles.metaPill}>
                  {(LANGUAGE_META[selected.lang] || LANGUAGE_META['en-US']).label}
                </span>
                {Number(selected.videoCount) > 0 && (
                  <span className={styles.metaPill}>
                    {selected.videoCount} {t('lessons')}
                  </span>
                )}
                {selected.category && <span className={styles.metaPill}>{selected.category}</span>}
              </div>
            </div>
            <div className={styles.player} ref={playerRef}>
              <iframe
                key={activeVideoId || 'playlist'}
                src={playerSrc}
                title={selected.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className={styles.lessonPanel}>
              <button
                type="button"
                className={styles.lessonToggle}
                onClick={() => setLessonsOpen((open) => !open)}
                aria-expanded={lessonsOpen}
              >
                <span className={styles.lessonToggleMain}>
                  <span className={styles.lessonToggleIcon}>
                    <FiList />
                  </span>
                  <span>
                    <span className={styles.lessonToggleTitle}>{t('playlist_videos')}</span>
                    <span className={styles.lessonToggleMeta}>
                      {videoState.status === 'loading' && t('loading_videos')}
                      {videoState.status === 'error' && t('videos_error_short')}
                      {videoState.status === 'ready' &&
                        `${videoState.videos.length} ${t('lessons')}`}
                      {videoState.status === 'idle' &&
                        `${selected.videoCount || 0} ${t('lessons')}`}
                    </span>
                  </span>
                </span>
                <FiChevronDown
                  className={`${styles.lessonChevron} ${
                    lessonsOpen ? styles.lessonChevronOpen : ''
                  }`}
                />
              </button>
              {lessonsOpen && (
                <div className={styles.lessonBody}>
                  {videoState.status === 'loading' && (
                    <div className={styles.videoStatus}>
                      <span className={styles.videoSpinner} />
                      {t('loading_videos')}
                    </div>
                  )}
                  {videoState.status === 'error' && (
                    <div className={styles.videoStatus}>
                      <FiAlertCircle />
                      <span>{t('videos_error')}</span>
                      <button type="button" onClick={retryVideos}>
                        <FiRefreshCw /> {t('retry')}
                      </button>
                    </div>
                  )}
                  {videoState.status === 'ready' && videoState.videos.length === 0 && (
                    <div className={styles.videoStatus}>{t('no_videos')}</div>
                  )}
                  {videoState.status === 'ready' && videoState.videos.length > 0 && (
                    <ol className={styles.videoList}>
                      {videoState.videos.map((video, index) => {
                        const isActive = video.videoId === activeVideoId;
                        return (
                          <li key={video.videoId}>
                            <button
                              type="button"
                              className={`${styles.videoRow} ${
                                isActive ? styles.videoRowActive : ''
                              }`}
                              onClick={() => playVideo(video.videoId)}
                              aria-current={isActive ? 'true' : undefined}
                            >
                              <span className={styles.videoNumber}>
                                {String(video.position || index + 1).padStart(2, '0')}
                              </span>
                              <span className={styles.videoThumb}>
                                <img src={video.thumbnail} alt="" loading="lazy" />
                                <span className={styles.videoThumbPlay}>
                                  <FiPlay />
                                </span>
                              </span>
                              <span className={styles.videoInfo}>
                                <span className={styles.videoTitle}>{video.title}</span>
                                <span className={styles.videoMeta}>
                                  {video.duration && (
                                    <span className={styles.videoDuration}>
                                      <FiClock /> {video.duration}
                                    </span>
                                  )}
                                  {isActive && (
                                    <span className={styles.nowPlaying}>
                                      <span className={styles.nowPlayingDot} />
                                      {t('now_playing')}
                                    </span>
                                  )}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              )}
            </div>
            <div className={styles.modalFooter}>
              <a
                href={playlistUrl(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.youtubeCta}
              >
                <FaYoutube /> {t('watch_youtube')} <FiExternalLink />
              </a>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export async function getServerSideProps() {
  try {
    const { getCourses } = await import('../../models/db');
    const courses = await getCourses();
    return { props: { courses } };
  } catch (error) {
    console.error('Failed to load courses:', error.message);
    return { props: { courses: [] } };
  }
}
