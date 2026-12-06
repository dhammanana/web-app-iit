import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Carousel from 'react-bootstrap/Carousel';
import styles from './CustomCarousel.module.css';

function CustomCarousel() {
  const [carouselData, setCarouselData] = useState([]);
  const [index, setIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/carousel?lang=${router.locale}`)
      .then((res) => res.json())
      .then((data) => setCarouselData(Array.isArray(data) ? data : []))
      .catch(() => setCarouselData([]));
  }, [router.locale]);

  if (!carouselData.length) {
    return (
      <div className={styles.customCarouselWrapper}>
        <div className={styles.blobA} />
        <div className={styles.blobB} />
        <div className={styles.heroInner}>
          <div className={styles.copy}>
            <span className="peace-eyebrow">☸ Theravada · Mindfulness · Wisdom</span>
            <h1 className={styles.title}>A peaceful place<br />to learn & practice</h1>
            <p className={styles.lede}>Study, meditation and community in the serene forests of Karuwalagaswewa, Sri Lanka.</p>
            <div className={styles.ctaRow}>
              <button className="peace-btn peace-btn-primary" onClick={() => router.push('/aboutus')}>Discover IIT</button>
              <button className="peace-btn peace-btn-ghost" onClick={() => router.push('/meditation')}>Begin meditation</button>
            </div>
          </div>
          <div className={styles.visual}>
            <div className={styles.imageCard}>
              <img src="/buddha_20250628.png" alt="Buddha" />
            </div>
            <div className={styles.floatCard}><span>🧘</span><div><strong>Daily practice</strong><small>Samatha · Vipassana</small></div></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.customCarouselWrapper}>
      <div className={styles.blobA} />
      <div className={styles.blobB} />
      <div className={styles.leaf}>☸</div>
      <Carousel
        className={styles.mainCarousel}
        activeIndex={index}
        onSelect={setIndex}
        fade
        interval={7000}
        pause="hover"
        indicators
      >
        {carouselData.map((item, i) => (
          <Carousel.Item key={item.id || i}>
            <div className={styles.heroInner} key={`${item.id}-${i === index}`}>
              <div className={`${styles.copy} ${styles.slideIn}`}>
                <span className="peace-eyebrow">0{i + 1} — International Institute of Theravada</span>
                <h1 className={styles.title}>{item.title}</h1>
                <div className={styles.lede} dangerouslySetInnerHTML={{ __html: item.description }} />
                <div className={styles.ctaRow}>
                  <button className="peace-btn peace-btn-primary" onClick={() => router.push('/aboutus')}>Explore the institute</button>
                  <button className="peace-btn peace-btn-ghost" onClick={() => router.push('/howtosupport')}>Support our mission</button>
                </div>
                <div className={styles.dots}>
                  {carouselData.map((_, d) => (
                    <button key={d} aria-label={`slide ${d + 1}`} onClick={() => setIndex(d)} className={`${styles.dot} ${d === index ? styles.dotActive : ''}`} />
                  ))}
                </div>
              </div>
              <div className={styles.visual}>
                <div className={styles.imageCard}>
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt || item.title}
                    style={{ width: item.imageWidth, height: item.imageHeight }}
                  />
                </div>
                <div className={styles.badge}>☸ Peace · Wisdom · Compassion</div>
              </div>
            </div>
          </Carousel.Item>
        ))}
      </Carousel>
      <div className={styles.scrollHint}><span /><em>scroll to breathe</em></div>
    </div>
  );
}

export default CustomCarousel;
