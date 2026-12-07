import React from 'react';
import { useRouter } from 'next/router';
import styles from './ourFocusCardComponent.module.css';
import sanitizeHtml from 'sanitize-html';

function OurFocusCardComponent(props) {
  const router = useRouter();
  const { cardData } = props;
  const target = cardData.href || cardData.link;

  const openCard = () => {
    if (!target) return;
    if (cardData.href) {
      router.push(target);
    } else {
      window.open(target, '_blank');
    }
  };

  return (
    <div
      className={styles.mainContainer}
      onClick={openCard}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openCard();
        }
      }}
      role={target ? 'link' : undefined}
      tabIndex={target ? 0 : undefined}
      style={{ cursor: target ? 'pointer' : 'default' }}
    >
      <div className={styles.ourFocusCardContainer}>
        <div className={styles.ourFocusImageContainer}>
          <img
            src={cardData.image}
            className={styles.ourFocusImage}
            alt={cardData.title || ''}
          />
        </div>
        <div className={styles.ourFocusHeader}>{cardData.title}</div>
        <div
          className={styles.ourFocusDetails}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(cardData.body || '') }}
        ></div>
      </div>
    </div>
  );
}

export default OurFocusCardComponent;
