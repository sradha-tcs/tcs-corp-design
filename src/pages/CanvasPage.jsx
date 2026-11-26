import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { BookOpen, Check, Copy, Database, Plus, RotateCcw, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import { ArticleCard, ThemeCard } from '../components/Cards/Cards.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import { TextArrowListItem } from '../components/ListShowcase/ListItems.jsx';
import Pill from '../components/Pill/Pill.jsx';
import { requestCanvasAnswer } from '../lib/canvasClient.js';
import { getSupportingContent } from '../lib/canvasResponse.js';
import './CanvasPage.css';

const STORAGE_KEY = 'tcs.canvas.conversation.v1';
const STARTERS = ['Tell me about your banking capabilities', 'How can we adopt agentic AI in retail banking?', 'How can TCS help modernise our cloud?', 'Show me digital twin use cases'];
const LOADING_STAGES = ['Connecting to TCS knowledge sources', 'Consulting specialist agents', 'Finding the most relevant TCS information'];
const LOADING_STAGE_DURATION = 1100;
const WORD_REVEAL_MAX_DURATION = 4800;
const WORD_REVEAL_MAX_INTERVAL = 32;

function renderAnimatedMarkdown(children, animation) {
  const renderedChildren = [];
  let hasVisibleContent = false;

  for (const child of Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number') {
      for (const part of String(child).split(/(\s+)/)) {
        if (!part.trim()) {
          if (hasVisibleContent) renderedChildren.push(part);
          continue;
        }
        const index = animation.wordIndex++;
        if (index < animation.visibleWordCount) {
          renderedChildren.push(<span className="canvas-word" key={index}>{part}</span>);
          hasVisibleContent = true;
        }
      }
      continue;
    }

    if (!isValidElement(child)) continue;
    if (child.props.className === 'canvas-word') {
      renderedChildren.push(child);
      hasVisibleContent = true;
      continue;
    }
    if (child.type === 'br' || child.type === 'img') {
      renderedChildren.push(child);
      hasVisibleContent = true;
      continue;
    }

    const nested = renderAnimatedMarkdown(child.props.children, animation);
    if (!nested.hasVisibleContent) continue;
    renderedChildren.push(cloneElement(child, undefined, nested.children));
    hasVisibleContent = true;
  }

  return { children: renderedChildren, hasVisibleContent };
}

function makeTurn(prompt) {
  return { id: crypto.randomUUID(), prompt, answer: '', status: 'loading', progressStep: 0, source: null, supportingIds: [], refinements: [] };
}

function initialPrompt() {
  return (new URLSearchParams(window.location.search).get('prompt') ?? '').trim().slice(0, 2000);
}

function readTurns() {
  const prompt = initialPrompt();
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (stored && Array.isArray(stored.turns) && (!prompt || stored.initialPrompt === prompt)) {
      const valid = stored.turns.slice(-20).filter(turn => turn && typeof turn.id === 'string' && typeof turn.prompt === 'string' && typeof turn.answer === 'string');
      if (valid.length) return valid.map(turn => ({ ...turn, status: ['loading', 'typing'].includes(turn.status) ? 'stopped' : turn.status, supportingIds: Array.isArray(turn.supportingIds) ? turn.supportingIds : [], refinements: Array.isArray(turn.refinements) ? turn.refinements.filter(value => typeof value === 'string').slice(0, 4) : [] }));
    }
  } catch {
    return prompt ? [makeTurn(prompt)] : [];
  }
  return prompt ? [makeTurn(prompt)] : [];
}

function supportingCard(item, index) {
  const key = `${item.id}-${index}`;
  if (item.kind === 'theme') return <ThemeCard key={key} className="four-column-slider__card" item={{ ...item, actionHref: '/#transformation' }} variant="image" />;
  return <ArticleCard key={key} className="four-column-slider__card" variant={item.kind === 'case-study' ? 'case-study' : 'article'} item={item} />;
}

function SupportingRail({ id, items, title = 'More from TCS' }) {
  const railRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: .12, rootMargin: '0px 0px -100px 0px' });
    observer.observe(railRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`canvas-support${visible ? ' canvas-support--visible' : ''}`} ref={railRef}>
      <div className="canvas-column"><h3 className="canvas-section-label">{title}</h3></div>
      <div className="canvas-support__rail">
        <FourColumnSlider id={id} title="Related content" items={items} showHeading={false} renderItem={supportingCard} />
      </div>
    </div>
  );
}

function AnswerTurn({ turn, index, busy, onRefine, onRetry, onFeedback }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const copyTimer = useRef(null);
  const wordAnimation = useRef({ wordIndex: 0, visibleWordCount: 0 });
  const markdownComponents = useRef(null);
  const supporting = getSupportingContent(turn.supportingIds);
  const supportingSlides = supporting.length > 4 ? supporting : [...supporting, ...supporting];
  const pending = ['loading', 'typing'].includes(turn.status);
  const Heading = index === 0 ? 'h1' : 'h2';
  wordAnimation.current.wordIndex = 0;
  wordAnimation.current.visibleWordCount = turn.status === 'typing' ? turn.visibleWordCount ?? 0 : Number.POSITIVE_INFINITY;

  if (!markdownComponents.current) {
    const animatedBlock = Tag => function AnimatedMarkdownBlock({ children, ...props }) {
      const rendered = renderAnimatedMarkdown(children, wordAnimation.current);
      return rendered.hasVisibleContent ? <Tag {...props}>{rendered.children}</Tag> : null;
    };
    markdownComponents.current = {
      a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
      p: animatedBlock('p'),
      h1: animatedBlock('h1'),
      h2: animatedBlock('h2'),
      h3: animatedBlock('h3'),
      h4: animatedBlock('h4'),
      li: animatedBlock('li'),
      ul: animatedBlock('ul'),
      ol: animatedBlock('ol'),
      blockquote: animatedBlock('blockquote'),
    };
  }

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(turn.answer);
      setCopied(true);
      setCopyError('');
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError('Copy was unavailable. You can select the response text instead.');
    }
  }

  return (
    <article className="canvas-turn" id={`turn-${turn.id}`} aria-busy={pending}>
      <div className="canvas-column">
        <Heading className="canvas-question">{turn.prompt}</Heading>
        <div className="canvas-answer-status">
          {turn.status === 'loading' ? <Sparkles className="canvas-answer-status__activity" size={16} aria-hidden="true" /> : <Database size={16} aria-hidden="true" />}
          <span>{turn.status === 'loading' ? LOADING_STAGES[turn.progressStep ?? 0] : turn.source === 'live' ? 'AI response' : 'Local preview'}</span>
        </div>
        {turn.answer && (
          <div className={`canvas-prose${pending ? ' canvas-prose--typing' : ''}`}>
            <ReactMarkdown skipHtml components={markdownComponents.current}>{turn.answer}</ReactMarkdown>
          </div>
        )}
        {turn.status === 'error' && <p className="canvas-error" role="alert">{turn.error ?? 'The response could not be completed. Please try again.'}</p>}
        {turn.status === 'stopped' && <p className="canvas-stopped">Response stopped.</p>}
        {!pending && (
          <div className="canvas-answer-actions">
            {supporting.length > 0 && <button className="canvas-related-toggle" type="button" aria-expanded={sourcesOpen} aria-controls={`sources-${turn.id}`} onClick={() => setSourcesOpen(open => !open)}><BookOpen size={16} aria-hidden="true" />{supporting.length} related items</button>}
            {turn.answer && <div className="canvas-feedback">
              <button type="button" aria-label="Helpful response" title="Helpful response" aria-pressed={turn.feedback === 'up'} onClick={() => onFeedback(turn.id, turn.feedback === 'up' ? null : 'up')}><ThumbsUp size={17} /></button>
              <button type="button" aria-label="Unhelpful response" title="Unhelpful response" aria-pressed={turn.feedback === 'down'} onClick={() => onFeedback(turn.id, turn.feedback === 'down' ? null : 'down')}><ThumbsDown size={17} /></button>
            </div>}
            {turn.answer && <button className="canvas-icon-button" type="button" aria-label={copied ? 'Copied' : 'Copy response'} title={copied ? 'Copied' : 'Copy response'} onClick={copyAnswer}>{copied ? <Check size={18} /> : <Copy size={18} />}</button>}
            <button className="canvas-icon-button" type="button" aria-label={turn.status === 'error' || turn.status === 'stopped' ? 'Retry response' : 'Regenerate response'} title={turn.status === 'error' || turn.status === 'stopped' ? 'Retry response' : 'Regenerate response'} disabled={busy} onClick={() => onRetry(turn.id)}><RotateCcw size={18} /></button>
          </div>
        )}
        {copyError && <p className="canvas-error" role="status">{copyError}</p>}
        {sourcesOpen && <div className="canvas-sources" id={`sources-${turn.id}`}><h3>Related website content</h3><ul>{supporting.map(item => <li key={item.id}><TextArrowListItem href={item.href ?? (item.kind === 'case-study' ? '/#case-studies' : '/insights')} className="canvas-sources__item">{item.title}</TextArrowListItem></li>)}</ul></div>}
      </div>
      {!pending && supporting.length > 0 && (
        <SupportingRail id={`support-${turn.id}`} items={supportingSlides} title={turn.railTitle} />
      )}
      {!pending && turn.refinements.length > 0 && (
        <div className="canvas-column canvas-refinement-block">
          <h3 className="canvas-section-label">Where next?</h3>
          <fieldset className="canvas-refinements" disabled={busy}>
            <legend className="sr-only">Refine this answer</legend>
            {turn.refinements.map(prompt => <Pill key={prompt} onClick={() => onRefine(prompt)}>{prompt}</Pill>)}
          </fieldset>
        </div>
      )}
    </article>
  );
}

export default function CanvasPage() {
  const [turns, setTurns] = useState(readTurns);
  const [composerKey, setComposerKey] = useState(0);
  const [composerError, setComposerError] = useState('');
  const abortRef = useRef(null);
  const originalPrompt = useRef(initialPrompt());
  const pendingId = turns.find(turn => ['loading', 'typing'].includes(turn.status))?.id ?? null;
  const busy = pendingId !== null;

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ initialPrompt: originalPrompt.current, turns }));
    } catch {
      return;
    }
  }, [turns]);

  useEffect(() => {
    if (!pendingId) return undefined;
    const index = turns.findIndex(turn => turn.id === pendingId);
    const turn = turns[index];
    const messages = turns.slice(0, index).filter(value => value.answer && value.status !== 'error').slice(-7).flatMap(value => [{ role: 'user', content: value.prompt }, { role: 'assistant', content: value.answer }]);
    messages.push({ role: 'user', content: turn.prompt });
    const controller = new AbortController();
    abortRef.current = controller;
    let typingTimer;
    let stageTimer;
    let dwellTimer;
    let stageIndex = 0;
    const startedAt = Date.now();

    function advanceStage() {
      stageIndex = Math.min(stageIndex + 1, LOADING_STAGES.length - 1);
      setTurns(current => current.map(value => value.id === pendingId ? { ...value, progressStep: stageIndex } : value));
      if (stageIndex < LOADING_STAGES.length - 1) stageTimer = window.setTimeout(advanceStage, LOADING_STAGE_DURATION);
    }
    stageTimer = window.setTimeout(advanceStage, LOADING_STAGE_DURATION);

    async function run() {
      try {
        const result = await requestCanvasAnswer(messages, controller.signal);
        if (controller.signal.aborted) return;
        const remainingDwell = Math.max(0, LOADING_STAGES.length * LOADING_STAGE_DURATION - (Date.now() - startedAt));
        if (remainingDwell > 0) {
          await new Promise(resolve => {
            dwellTimer = window.setTimeout(resolve, remainingDwell);
            controller.signal.addEventListener('abort', resolve, { once: true });
          });
        }
        if (controller.signal.aborted) return;
        window.clearTimeout(stageTimer);
        const wordCount = result.answer.match(/\S+/g)?.length ?? 0;
        const revealInterval = Math.min(WORD_REVEAL_MAX_INTERVAL, WORD_REVEAL_MAX_DURATION / Math.max(1, wordCount));
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const shouldAnimate = wordCount > 0 && !reducedMotion;
        let visibleWordCount = shouldAnimate ? 0 : wordCount;
        setTurns(current => current.map(value => value.id === pendingId ? {
          ...value,
          ...result,
          answer: result.answer,
          visibleWordCount,
          status: shouldAnimate ? 'typing' : 'complete',
        } : value));

        if (!shouldAnimate) return;
        const reveal = () => {
          if (controller.signal.aborted) return;
          visibleWordCount += 1;
          const complete = visibleWordCount >= wordCount;
          setTurns(current => current.map(value => value.id === pendingId ? { ...value, visibleWordCount, status: complete ? 'complete' : 'typing' } : value));
          if (!complete) typingTimer = window.setTimeout(reveal, revealInterval);
        };
        typingTimer = window.setTimeout(reveal, revealInterval);
      } catch (error) {
        if (!controller.signal.aborted) setTurns(current => current.map(value => value.id === pendingId ? { ...value, status: 'error', error: error.message } : value));
      }
    }
    run();
    return () => { controller.abort(); window.clearTimeout(typingTimer); window.clearTimeout(stageTimer); window.clearTimeout(dwellTimer); };
  }, [pendingId]);

  useEffect(() => {
    if (!pendingId) return;
    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(`turn-${pendingId}`);
      if (element && turns.length > 1) element.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pendingId]);

  function ask(value) {
    const prompt = value.trim();
    if (!prompt || busy) return false;
    if (prompt.length > 2000) { setComposerError('Please keep the prompt under 2,000 characters.'); return false; }
    setComposerError('');
    setTurns(current => [...current, makeTurn(prompt)]);
    return true;
  }

  function stop() {
    abortRef.current?.abort();
    setTurns(current => current.map(turn => turn.id === pendingId ? { ...turn, status: 'stopped' } : turn));
  }

  function reset() {
    abortRef.current?.abort();
    originalPrompt.current = '';
    sessionStorage.removeItem(STORAGE_KEY);
    history.replaceState(null, '', '/canvas');
    setTurns([]);
    setComposerKey(current => current + 1);
    setComposerError('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function retry(id) {
    if (busy) return;
    setTurns(current => {
      const index = current.findIndex(turn => turn.id === id);
      return current.slice(0, index + 1).map(turn => turn.id === id ? { ...turn, answer: '', error: null, status: 'loading', progressStep: 0, feedback: null } : turn);
    });
  }

  function feedback(id, value) {
    setTurns(current => current.map(turn => turn.id === id ? { ...turn, feedback: value } : turn));
  }

  return (
    <div className={`canvas-page${busy ? ' canvas-page--generating' : ''}`}>
      <a className="canvas-skip" href="#canvas-main">Skip to conversation</a>
      <header className="canvas-brand">
        <a href="/" aria-label="TCS home"><img className="canvas-brand__logo" src="/assets/tcs-logo.svg" alt="TCS" /></a>
        <button className="canvas-new" type="button" onClick={reset} title="New conversation"><Plus size={20} aria-hidden="true" /><span>New conversation</span></button>
        <img className="canvas-brand__symbol" src="/assets/tcs-brand-symbol.svg" alt="Tata" />
      </header>
      <main className="canvas-main" id="canvas-main">
        {!turns.length && <div className="canvas-column canvas-empty"><h1>What would you like to explore?</h1><div className="canvas-starters">{STARTERS.map(prompt => <Pill key={prompt} onClick={() => ask(prompt)}>{prompt}</Pill>)}</div></div>}
        {turns.map((turn, index) => <AnswerTurn key={turn.id} turn={turn} index={index} busy={busy} onRefine={ask} onRetry={retry} onFeedback={feedback} />)}
        <p className="sr-only" role="status" aria-live="polite">{busy ? LOADING_STAGES[turns.find(turn => turn.id === pendingId)?.progressStep ?? 0] : turns.at(-1)?.status === 'complete' ? 'Response ready' : ''}</p>
      </main>
      <FloatingPromptBar
        promptText="Ask a follow-up"
        onSubmitPrompt={ask}
        busy={busy}
        onStop={stop}
        resetKey={composerKey}
        protectBottom
        backgroundMode="auto"
        notice="AI responses may be incomplete."
        errorMessage={composerError}
      />
    </div>
  );
}