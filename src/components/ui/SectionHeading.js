import Reveal from './Reveal';

export default function SectionHeading({ eyebrow, title, lead, center = false, light = false }) {
  return (
    <Reveal className={center ? 'peace-center' : ''} style={{ marginBottom: 48 }}>
      <div className={center ? 'peace-center' : ''}>
        {eyebrow && <span className="peace-eyebrow">{eyebrow}</span>}
        {title && (
          <h2 className="peace-h2" style={light ? { color: '#fff' } : undefined}>
            {title}
          </h2>
        )}
        {lead && (
          <p className="peace-lead" style={light ? { color: 'rgba(255,255,255,.75)' } : undefined}>
            {lead}
          </p>
        )}
      </div>
    </Reveal>
  );
}
