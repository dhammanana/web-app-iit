import React from "react";
import { Container, Accordion } from "react-bootstrap";
import styles from './GeneralFaqSection.module.css';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

const GeneralFAQ = ({ faqs }) => {
  const list = Array.isArray(faqs) ? faqs.slice(0, 6) : [];
  if (!list.length) return null;
  return (
    <section className={styles.section}>
      <Container className={styles.wrap}>
        <SectionHeading center eyebrow="Calm clarity" title="Frequently asked questions" lead="Everything you need to know before visiting, studying or supporting." />
        <Reveal delay={100}>
          <Accordion flush className={styles.acc}>
            {list.map((card, index) => (
              <Accordion.Item eventKey={index.toString()} key={index} className={styles.item}>
                <Accordion.Header><span className={styles.q}>{String(index + 1).padStart(2, '0')}</span><span className={styles.header}>{card.question}</span></Accordion.Header>
                <Accordion.Body><div className={styles.body}>{card.answer}</div></Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  );
};

export default GeneralFAQ;
