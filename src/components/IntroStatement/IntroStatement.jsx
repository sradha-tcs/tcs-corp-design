import { Fragment } from 'react';
import useScrollTextProgress from '../../lib/useScrollTextProgress.js';
import './IntroStatement.css';

export default function IntroStatement({
  id,
  lead,
  ending = '',
  separator = ' \u2014 ',
  theme = 'auto',
  as: Text = 'p',
  label = 'Introduction',
}) {
  const { ref: revealRef } = useScrollTextProgress();
  const leadWords = lead.trim().split(/\s+/).filter(Boolean);
  const endingWords = ending ? `${separator}${ending}`.trim().split(/\s+/).filter(Boolean) : [];

  function renderWords(words, offset = 0) {
    return words.map((word, index) => (
      <Fragment key={index}>
        {index > 0 && ' '}
        <span className="intro-statement__word" data-scroll-word style={{ '--word-index': index + offset }}>{word}</span>
      </Fragment>
    ));
  }

  return (
    <section className={`intro-statement intro-statement--${theme}`} id={id} aria-label={label}>
      <div className="intro-statement__inner">
        <Text className="intro-statement__text" ref={revealRef} data-intro-reveal style={{ '--intro-word-count': leadWords.length + endingWords.length }}>
          {renderWords(leadWords)}
          {endingWords.length > 0 && <>{' '}<span className="intro-statement__ending">{renderWords(endingWords, leadWords.length)}</span></>}
        </Text>
      </div>
    </section>
  );
}