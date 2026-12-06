import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../../components/header/Header';
import Footer from '../../components/footer/Footer';
import Reveal from '../../components/ui/Reveal';
import styles from '../../components/education/Nmc.module.css';
import {
  program,
  creditDistribution,
  semesters,
  subjectProgression,
  courseOutlines,
  examinations,
  gradingScale,
  awardClassification,
  gradingNote,
  vacation,
  admissions,
} from '../../data/nmc';
import {
  FiBookOpen,
  FiShield,
  FiFeather,
  FiGlobe,
  FiSun,
  FiHome,
  FiHeart,
  FiSearch,
  FiAward,
  FiArrowRight,
  FiX,
} from 'react-icons/fi';

const AREA_ICONS = {
  abhidhamma: FiBookOpen,
  vinaya: FiShield,
  suttanta: FiFeather,
  pali: FiGlobe,
  meditation: FiSun,
  history: FiHome,
  practice: FiHeart,
};

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'subjects', label: 'By Subject' },
  { id: 'catalogue', label: 'Course Catalogue' },
  { id: 'assessment', label: 'Assessment' },
  { id: 'admissions', label: 'Admissions' },
];

export default function NissayamuttakaPage() {
  const [active, setActive] = useState('overview');
  const [phase, setPhase] = useState('Basic');
  const [semId, setSemId] = useState('b1s1');
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const activeSem = semesters.find((s) => s.id === semId) || semesters[0];
  const phaseSemesters = semesters.filter((s) => s.phase === phase);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 132;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  useEffect(() => {
    const onScroll = () => {
      let current = NAV[0].id;
      for (const item of NAV) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 170) current = item.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!selected && !selectedSubject) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setSelectedSubject(null);
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selected, selectedSubject]);

  const selectPhase = (p) => {
    setPhase(p);
    const first = semesters.find((s) => s.phase === p);
    if (first) setSemId(first.id);
  };

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courseOutlines.filter((c) => {
      if (areaFilter !== 'all' && c.areaKey !== areaFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.topics.toLowerCase().includes(q)
      );
    });
  }, [query, areaFilter]);

  const areas = [
    { key: 'all', label: 'All areas' },
    { key: 'abhidhamma', label: 'Abhidhamma' },
    { key: 'vinaya', label: 'Vinaya' },
    { key: 'suttanta', label: 'Suttanta' },
    { key: 'pali', label: 'Pāli' },
    { key: 'meditation', label: 'Meditation' },
    { key: 'practice', label: 'Practice' },
  ];

  return (
    <div className={styles.page}>
      <Head>
        <title>Nissayamuttaka Programme (NmC) | International Institute of Theravada</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="The complete Nissayamuttaka Programme curriculum at IIT — a six-year Dhamma-Vinaya training across Abhidhamma, Vinaya, Suttanta, Pāli, meditation and monastic practice."
        />
      </Head>

      <Header />

      {/* ---------------- HERO ---------------- */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroInner}>
            <div>
              <div className={styles.crumbs}>
                <Link href="/education">Education</Link>
                <span>/</span>
                <span>Nissayamuttaka Programme</span>
              </div>
              <span className={styles.heroEyebrow}>Nissayamuttaka Programme · NmC</span>
              <h1 className={styles.heroTitle}>
                Nissayamuttaka <span>Course</span>
              </h1>
              <p className={styles.heroLead}>
                {program.subtitle}. The compulsory foundation programme for every monk entering the
                International Institute of Theravada — blending scriptural study, Vinaya practice,
                meditation and monastic craft across six years.
              </p>
              <div className={styles.heroActions}>
                <button type="button" className={`${styles.btn} ${styles.btnGold}`} onClick={() => scrollTo('curriculum')}>
                  Explore the curriculum <FiArrowRight />
                </button>
                <button type="button" className={`${styles.btn} ${styles.btnLight}`} onClick={() => scrollTo('admissions')}>
                  Admissions
                </button>
              </div>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>6</div>
                  <div className={styles.heroStatLabel}>Years</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{program.academicCredits}</div>
                  <div className={styles.heroStatLabel}>Academic credits</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{program.practicalCredits}</div>
                  <div className={styles.heroStatLabel}>Practical credits</div>
                </div>
                <div className={styles.heroStat}>
                  <div className={styles.heroStatNum}>{program.totalCredits}</div>
                  <div className={styles.heroStatLabel}>Total credits</div>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <div className={styles.heroArtRing}>
                <img src="/DhammaChakra.svg" alt="Dhamma wheel" />
                <span className={styles.heroArtBadge}>Nissayamuttaka</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- SUB NAV ---------------- */}
      <nav className={styles.subnav} aria-label="Nissayamuttaka section navigation">
        <div className={styles.subnavInner}>
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`${styles.subnavLink} ${active === item.id ? styles.subnavLinkActive : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ---------------- OVERVIEW ---------------- */}
      <section id="overview" className={styles.section}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Programme overview</span>
            <h2 className={styles.title}>A monk trained to stand on his own</h2>
            <p className={styles.lead}>
              The Nissayamuttaka Programme prepares a monk for independent monastic life — in
              personal practice and in Dhamma propagation. It combines theoretical grounding,
              hands-on experience in Vinaya acts, systematic meditation training and practical
              monastic skills, so that a graduate can abide independently of a teacher.
            </p>
          </Reveal>
          <div className={styles.overviewGrid}>
            <Reveal>
              <div className={styles.outcomeGrid}>
                {program.outcomes.map((o) => (
                  <div className={styles.outcomeItem} key={o}>
                    <span className={styles.outcomeCheck}>✓</span>
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className={styles.creditCard}>
                <h3 className={styles.creditCardTitle}>Credit distribution</h3>
                <p className={styles.creditCardSub}>Academic and practical credits across the programme</p>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Programme</th>
                        <th className={styles.numCol}>Academic</th>
                        <th className={styles.numCol}>Practical</th>
                        <th className={styles.numCol}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {creditDistribution.map((row) => (
                        <tr key={row.program} className={row.totalRow ? styles.totalRow : undefined}>
                          <td>
                            {row.program}
                            <div style={{ fontSize: 12, color: 'var(--peace-muted)', marginTop: 2 }}>
                              {row.duration}
                            </div>
                          </td>
                          <td className={styles.numCol}>{row.academic}</td>
                          <td className={styles.numCol}>{row.practical}</td>
                          <td className={styles.numCol}>{row.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ marginTop: 18, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {program.medium.map((m) => (
                    <span key={m} className={styles.creditBadge}>
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <div className={styles.phaseGrid}>
            <Reveal className={`${styles.phaseCard} ${styles.phaseCardGold}`}>
              <span className={styles.phaseTag}>Phase 1</span>
              <h3>Nissayamuttaka Basic</h3>
              <p>
                The first two years lay the foundation: fundamentals of Theravada and Abhidhamma,
                the core Vinaya rules, foundational Suttanta, and Basic Pāli — accompanied by daily
                meditation, chanting and monastic duties.
              </p>
              <div className={styles.phaseFacts}>
                <div className={styles.phaseFact}>
                  <b>2</b> years
                </div>
                <div className={styles.phaseFact}>
                  <b>56</b> academic credits
                </div>
                <div className={styles.phaseFact}>
                  <b>24</b> practical credits
                </div>
              </div>
            </Reveal>
            <Reveal delay={120} className={`${styles.phaseCard} ${styles.phaseCardBlue}`}>
              <span className={styles.phaseTag}>Phase 2</span>
              <h3>Nissayamuttaka Advanced</h3>
              <p>
                The final four years deepen study into the Abhidhamma Piṭaka, the full Pātimokkha,
                Bhikkhunī rules, formal Vinaya acts, Pāli grammar and reading, Samatha and
                Vipassanā, and monastic craftsmanship.
              </p>
              <div className={styles.phaseFacts}>
                <div className={styles.phaseFact}>
                  <b>4</b> years
                </div>
                <div className={styles.phaseFact}>
                  <b>112</b> academic credits
                </div>
                <div className={styles.phaseFact}>
                  <b>64</b> practical credits
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- CURRICULUM ---------------- */}
      <section id="curriculum" className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Curriculum by semester</span>
            <h2 className={styles.title}>Twelve semesters, one integrated path</h2>
            <p className={styles.lead}>
              Each year has two semesters of five months. Every semester balances academic courses
              with practical training in meditation, chanting, monastic duties and crafts.
            </p>
          </Reveal>

          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist" aria-label="Programme phase">
              {['Basic', 'Advanced'].map((p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={phase === p}
                  className={`${styles.tab} ${phase === p ? styles.tabActive : ''}`}
                  onClick={() => selectPhase(p)}
                >
                  {p}
                  <span className={styles.tabCount}>
                    {semesters.filter((s) => s.phase === p).length} semesters
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.semRow}>
            {phaseSemesters.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`${styles.semPill} ${semId === s.id ? styles.semPillActive : ''}`}
                onClick={() => setSemId(s.id)}
              >
                Year {s.year} · Semester {s.semester}
              </button>
            ))}
          </div>

          <div className={styles.semPanel}>
            <div className={styles.semPanelHead}>
              <h3 className={styles.semPanelTitle}>{activeSem.label}</h3>
              <div className={styles.semCredits}>
                <span className={styles.creditBadge}>
                  Academic <b>{activeSem.academicCredits}</b>
                </span>
                <span className={styles.creditBadge}>
                  Practical <b>{activeSem.practicalCredits}</b>
                </span>
              </div>
            </div>

            <div className={styles.groupLabel}>Academic courses</div>
            <div className={styles.tableWrap}>
              <table className={styles.semTable}>
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>#</th>
                    <th>Course</th>
                    <th>Code</th>
                    <th className={styles.numCol}>Credits</th>
                    <th className={styles.numCol}>Lectures</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSem.academic.map((c, i) => (
                    <tr key={`${c.code}-${i}`}>
                      <td className={styles.numCol}>{i + 1}</td>
                      <td>{c.name}</td>
                      <td>
                        <span className={styles.courseCode}>{c.code}</span>
                      </td>
                      <td className={styles.numCol}>{c.credits}</td>
                      <td className={styles.numCol}>{c.lectures}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.groupLabel}>Practical training courses</div>
            <div className={styles.tableWrap}>
              <table className={styles.semTable}>
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>#</th>
                    <th>Course</th>
                    <th>Code</th>
                    <th className={styles.numCol}>Credits</th>
                    <th className={styles.numCol}>Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSem.practical.map((c, i) => (
                    <tr key={`${c.code}-${i}`}>
                      <td className={styles.numCol}>{i + 1}</td>
                      <td>{c.name}</td>
                      <td>
                        <span className={styles.courseCode}>{c.code}</span>
                      </td>
                      <td className={styles.numCol}>{c.credits}</td>
                      <td className={styles.numCol}>{c.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- BY SUBJECT ---------------- */}
      <section id="subjects" className={styles.section}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Curriculum by subject</span>
            <h2 className={styles.title}>How each discipline threads through the years</h2>
            <p className={styles.lead}>
              The programme is organised around key subject areas. Each area progresses through the
              Basic phase (first two years) and the Advanced phase (final four years).
            </p>
          </Reveal>
          <div className={styles.subjectGrid}>
            {subjectProgression.map((s) => {
              const Icon = AREA_ICONS[s.key] || FiBookOpen;
              const stages = s.basic.length + s.advanced.length;
              return (
                <Reveal key={s.area}>
                  <button
                    type="button"
                    className={styles.subjectCard}
                    onClick={() => {
                      setSelected(null);
                      setSelectedSubject(s);
                    }}
                    aria-haspopup="dialog"
                  >
                    <div className={styles.subjectHead}>
                      <span className={styles.subjectIcon}>
                        <Icon />
                      </span>
                      <h4>{s.area}</h4>
                    </div>
                    <p className={styles.subjectSummary}>
                      {stages} study {stages === 1 ? 'stage' : 'stages'} across the Basic and
                      Advanced phases.
                    </p>
                    <span className={styles.subjectCta}>
                      View progression <FiArrowRight />
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- COURSE CATALOGUE ---------------- */}
      <section id="catalogue" className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Full course catalogue</span>
            <h2 className={styles.title}>Courses delivered at IIT</h2>
            <p className={styles.lead}>
              All {courseOutlines.length} courses across the Theravada curriculum. Search or filter
              by subject area, then select any course to read its full outline — description,
              learning outcomes, topics, teaching methods, assessment and reading materials.
            </p>
          </Reveal>

          <div className={styles.courseToolbar}>
            <div className={styles.searchWrap}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="search"
                className={styles.search}
                placeholder="Search by course name, code, topic…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search courses"
              />
            </div>
            <div className={styles.chips}>
              {areas.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  className={`${styles.chip} ${areaFilter === a.key ? styles.chipActive : ''}`}
                  onClick={() => setAreaFilter(a.key)}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <p className={styles.resultCount}>
            {filteredCourses.length} course{filteredCourses.length === 1 ? '' : 's'} shown
            {areaFilter !== 'all' ? ` · ${areas.find((a) => a.key === areaFilter)?.label}` : ''}
            <span className={styles.resultHint}> · Select a course to view details</span>
          </p>

          <div className={styles.catScroll}>
            <div className={styles.catTileGrid}>
              {filteredCourses.map((c) => (
                <button
                  key={`${c.name}-${c.code}`}
                  type="button"
                  className={styles.catTile}
                  onClick={() => {
                    setSelectedSubject(null);
                    setSelected(c);
                  }}
                  aria-haspopup="dialog"
                >
                  <span className={styles.catTileArea}>{c.area}</span>
                  <span className={styles.catTileName}>{c.name}</span>
                  <span className={styles.catTileMeta}>
                    <span className={styles.courseCode}>{c.code}</span>
                    <span>{c.credit} credits</span>
                  </span>
                  <span className={styles.catTileCta}>
                    View details <FiArrowRight />
                  </span>
                </button>
              ))}
              {filteredCourses.length === 0 && (
                <div className={styles.empty}>
                  No courses match that search. Try a different name, code or subject area.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- ASSESSMENT ---------------- */}
      <section id="assessment" className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Examinations &amp; grading</span>
            <h2 className={styles.title}>Assessment with rigour and clarity</h2>
            <p className={styles.lead}>{examinations.intro}</p>
          </Reveal>

          <div className={styles.assessGrid}>
            {examinations.papers.map((p) => (
              <Reveal key={p.title} className={styles.assessCard}>
                <h4>{p.title}</h4>
                <div className={styles.assessTime}>
                  {p.duration} · {p.time}
                </div>
                <ul>
                  {p.format.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <span className={styles.assessMarks}>{p.marks}</span>
              </Reveal>
            ))}
          </div>

          <Reveal className={styles.noteBox}>{examinations.practical}</Reveal>

          <div className={styles.gradeGrid} style={{ marginTop: 34 }}>
            <Reveal className={styles.gradeTableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Percentage</th>
                    <th className={styles.numCol}>Grade</th>
                    <th className={styles.numCol}>Grade point</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {gradingScale.map((g) => (
                    <tr key={g.grade}>
                      <td>{g.range}</td>
                      <td className={styles.numCol}>
                        <b>{g.grade}</b>
                      </td>
                      <td className={styles.numCol}>{g.points}</td>
                      <td>{g.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <Reveal delay={100}>
              <h3 className={styles.creditCardTitle} style={{ marginBottom: 14 }}>
                Award classification
              </h3>
              <div className={styles.awardList}>
                {awardClassification.map((a) => (
                  <div className={styles.awardItem} key={a.classification}>
                    <b>{a.classification}</b>
                    <span>GPA {a.gpa}</span>
                  </div>
                ))}
              </div>
              <p className={styles.courseText} style={{ marginTop: 18 }}>
                {gradingNote}
              </p>
            </Reveal>
          </div>

          <Reveal className={styles.noteBox} style={{ marginTop: 26 }}>
            <strong>Vacation.</strong> {vacation.intro} First semester vacation falls in{' '}
            {vacation.months[0].month}, the second in {vacation.months[1].month}. {vacation.note}
          </Reveal>
        </div>
      </section>

      {/* ---------------- ADMISSIONS ---------------- */}
      <section id="admissions" className={styles.section}>
        <div className={styles.container}>
          <Reveal className={styles.head}>
            <span className={styles.eyebrow}>Admissions &amp; eligibility</span>
            <h2 className={styles.title}>Join the programme</h2>
            <p className={styles.lead}>{admissions.intro}</p>
          </Reveal>

          <div className={styles.admissionGrid}>
            <Reveal className={styles.admissionCard}>
              <h3>
                <FiAward style={{ verticalAlign: '-3px', marginRight: 8, color: 'var(--peace-gold)' }} />
                Eligibility criteria
              </h3>
              <ul className={styles.checkList}>
                {admissions.eligibility.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100} className={styles.admissionCard}>
              <h3>
                <FiGlobe style={{ verticalAlign: '-3px', marginRight: 8, color: 'var(--peace-gold)' }} />
                Language proficiency
              </h3>
              <ul className={styles.checkList}>
                {admissions.language.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal className={styles.noteBox} style={{ marginTop: 24 }}>
            <strong>Compulsory foundation.</strong> {admissions.foundation}
          </Reveal>
          <Reveal className={styles.noteBox} style={{ marginTop: 12 }}>
            <strong>Free of charge.</strong> {admissions.cost.join(' ')}
          </Reveal>

          <Reveal className={styles.ctaBand}>
            <div>
              <h3>Begin your Nissayamuttaka journey</h3>
              <p>
                Applications are welcome from Theravada monks of all Nikāyas and nationalities.
                Review the programme and register your interest with the institute.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <a
                className={`${styles.btn} ${styles.btnGold}`}
                href="https://forms.gle/XBmpoPwBV2gt3ngb7"
                target="_blank"
                rel="noreferrer"
              >
                Get registered <FiArrowRight />
              </a>
              <Link className={`${styles.btn} ${styles.btnLight}`} href="/nmcmain">
                Application details
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- COURSE DETAIL MODAL ---------------- */}
      {selected && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHead}>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setSelected(null)}
                aria-label="Close course details"
              >
                <FiX />
              </button>
              <span className={styles.modalArea}>{selected.area}</span>
              <h3 id="course-modal-title" className={styles.modalTitle}>
                {selected.name}
              </h3>
              <div className={styles.modalMeta}>
                <span className={styles.courseCode}>{selected.code}</span>
                <span>{selected.level}</span>
              </div>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFacts}>
                <div className={styles.factBox}>
                  <span>Credit hours</span>
                  <b>{selected.credit}</b>
                </div>
                <div className={styles.factBox}>
                  <span>Contact hours</span>
                  <b>{selected.contact}</b>
                </div>
              </div>

              {selected.description && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Course description</p>
                  <p className={styles.courseText}>{selected.description}</p>
                </div>
              )}
              {selected.outcomes && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Learning outcomes</p>
                  <p className={styles.courseText}>{selected.outcomes}</p>
                </div>
              )}
              {selected.topics && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Topics covered</p>
                  <p className={styles.courseText}>{selected.topics}</p>
                </div>
              )}
              {selected.methods && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Teaching &amp; learning</p>
                  <p className={styles.courseText}>{selected.methods}</p>
                </div>
              )}
              {selected.assessment && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Assessment</p>
                  <p className={styles.courseText}>{selected.assessment}</p>
                </div>
              )}
              {selected.references && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Reading materials</p>
                  <p className={styles.courseText}>{selected.references}</p>
                </div>
              )}
            </div>

            <div className={styles.modalFoot}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnGold}`}
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- SUBJECT PROGRESSION MODAL ---------------- */}
      {selectedSubject && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSubject(null);
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHead}>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setSelectedSubject(null)}
                aria-label="Close subject progression"
              >
                <FiX />
              </button>
              <span className={styles.modalArea}>Curriculum by subject</span>
              <h3 id="subject-modal-title" className={styles.modalTitle}>
                {selectedSubject.area}
              </h3>
              <div className={styles.modalMeta}>
                <span>
                  {selectedSubject.basic.length + selectedSubject.advanced.length} progression
                  stages
                </span>
              </div>
            </div>

            <div className={styles.modalBody}>
              {selectedSubject.basic.length > 0 && (
                <div className={styles.courseSection}>
                  <p className={styles.courseLabel}>Nissayamuttaka Basic · 2 years</p>
                  {selectedSubject.basic.map((r) => (
                    <div className={styles.modalRow} key={`b-${r.when}`}>
                      <span className={styles.progWhen}>{r.when}</span>
                      <span className={styles.progCourses}>{r.courses.join(' · ')}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className={styles.courseSection}>
                <p className={styles.courseLabel}>Nissayamuttaka Advanced · 4 years</p>
                {selectedSubject.advanced.map((r) => (
                  <div className={styles.modalRow} key={`a-${r.when}`}>
                    <span className={styles.progWhen}>{r.when}</span>
                    <span className={styles.progCourses}>{r.courses.join(' · ')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.modalFoot}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnGold}`}
                onClick={() => setSelectedSubject(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
