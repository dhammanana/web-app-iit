import React from 'react';
import { Carousel, Container } from 'react-bootstrap';
import ReactPlayer from 'react-player';
import sanitizeHtml from 'sanitize-html';
import useTranslation from 'next-translate/useTranslation';
import SectionHeading from '../ui/SectionHeading';

const Testimonials = ({ testimonials }) => {
  const { t } = useTranslation('testimonials');
  const list = Array.isArray(testimonials) ? testimonials : [];
  if (!list.length) return null;
  return (
    <section style={{ background: 'linear-gradient(180deg,#23201b 0%,#3a2f1c 60%,#4a3a1e 100%)', padding: '110px 0', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 600, height: 600, background: 'radial-gradient(circle,rgba(245,233,201,.14),transparent 70%)', top: -200, right: -200, borderRadius: '50%' }} />
      <Container style={{ maxWidth: 1140, position: 'relative' }}>
        <SectionHeading light center eyebrow="Voices of peace" title="Stories from our community" lead="Practitioners share how study and meditation changed their lives." />
        <Carousel interval={8000} pause="hover" indicators={list.length > 1} controls={list.length > 1}>
          {list.map((item, index) => (
            <Carousel.Item key={index}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center', padding: '20px 60px 60px' }} className="testimonial-grid">
                <div style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px -20px rgba(0,0,0,.5)', border: '1px solid rgba(255,255,255,.12)', aspectRatio: '16/10', background: '#000' }}>
                  <ReactPlayer width="100%" height="100%" url={item.video} controls className="react-player" />
                </div>
                <div>
                  <div style={{ fontSize: 52, lineHeight: 1, color: '#e9d9ae', fontFamily: 'Georgia,serif', marginBottom: 8 }}>“</div>
                  <div style={{ fontFamily: 'Playfair Display,Georgia,serif', fontSize: 'clamp(20px,2.4vw,30px)', lineHeight: 1.5, color: '#fff', marginBottom: 18 }}>{item.quote}</div>
                  <div style={{ color: 'rgba(255,255,255,.65)', fontSize: 15, lineHeight: 1.8 }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description || '') }} />
                  <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 40, height: 1.5, background: '#e9d9ae', display: 'inline-block' }} />
                    <small style={{ letterSpacing: 2, textTransform: 'uppercase', color: '#e9d9ae', fontSize: 12, fontWeight: 700 }}>Community voice · 0{index + 1}</small>
                  </div>
                </div>
              </div>
            </Carousel.Item>
          ))}
        </Carousel>
      </Container>
      <style jsx global>{`@media(max-width:900px){.testimonial-grid{grid-template-columns:1fr !important;padding:10px 10px 50px !important;text-align:center}.testimonial-grid>div:last-child{display:flex;flex-direction:column;align-items:center}}`}</style>
    </section>
  );
};

export default Testimonials;
