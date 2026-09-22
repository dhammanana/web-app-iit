import React from 'react';
import { Container } from 'react-bootstrap';
import styles from './NewsAndEvents.module.css';
import Carousel from 'react-multi-carousel';
import { CustomButtonGroup } from '../customarrow/CustomArrows';
import useTranslation from 'next-translate/useTranslation';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

const NewsAndEventsComponent = ({ newsAndEvents }) => {
  const { t } = useTranslation('news-and-events');
  const responsive = {
    superLargeDesktop: { breakpoint: { max: 4000, min: 3000 }, items: 4 },
    desktop: { breakpoint: { max: 3000, min: 1024 }, items: 3 },
    tablet: { breakpoint: { max: 1024, min: 640 }, items: 2 },
    mobile: { breakpoint: { max: 640, min: 0 }, items: 1 },
  };
  const list = Array.isArray(newsAndEvents) ? newsAndEvents.slice(0, 9) : [];
  if (!list.length) return null;

  return (
    <section className={styles.mainDiv}>
      <Container className={styles.relativeClass}>
        <div className={styles.headRow}>
          <SectionHeading eyebrow="Stay connected" title={t('news_and_events')} lead="Dhamma talks, retreats, ceremonies and community stories." />
          <a href="/newsandevents" className={styles.viewAll}>View all →</a>
        </div>
        <Reveal delay={120}>
          <Carousel
            ssr itemClass={styles.item} responsive={responsive} infinite
            arrows={false} customButtonGroup={<CustomButtonGroup />}
            renderButtonGroupOutside showDots={false} autoPlay autoPlaySpeed={5200}
          >
            {list.map((card, index) => (
              <a key={card.id || index} href={`/newsandevents/${card.id}`} target="_blank" rel="noreferrer" className={styles.card}>
                <span className={styles.imgWrap}>
                  <img src={card.image} alt={card.title} loading="lazy" onError={(e) => { e.target.src = '/IIT-1.png'; }} />
                  <span className={`${styles.pill} ${styles['pill' + (card.type || 'News')]}`}>{card.type}</span>
                </span>
                <span className={styles.body}>
                  <small className={styles.date}>{(card.date || '').slice(0, 10)} · {card.type}</small>
                  <strong className={styles.title}>{card.title}</strong>
                  <span className={styles.desc}>{`${(card.description || '').replace(/<[^>]*>/g, '').slice(0, 120)}…`}</span>
                  <span className={styles.more}>{t('read_more')} →</span>
                </span>
              </a>
            ))}
          </Carousel>
        </Reveal>
      </Container>
    </section>
  );
};

export default NewsAndEventsComponent;
