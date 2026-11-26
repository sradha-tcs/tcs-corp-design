import { useId, useState } from 'react';
import { AccordionListItem, ArticleListItem, GeneralListItem, IndustryListItem, TextArrowListItem } from './ListItems.jsx';

const accordionItems = [
  {
    id: 'cloud',
    label: 'Cloud transformation',
    content: 'Modernize applications, infrastructure and operating models to build a more resilient, adaptable cloud foundation.',
  },
  {
    id: 'ai',
    label: 'Responsible AI adoption',
    content: 'Connect business priorities, data readiness and responsible governance to move AI initiatives into production.',
  },
];

function TextArrowList() {
  return (
    <div className="list-showcase__text-list">
      <TextArrowListItem href="/what-we-do">Explore our capabilities</TextArrowListItem>
      <TextArrowListItem href="/insights">Read our latest thinking</TextArrowListItem>
    </div>
  );
}

function AccordionList() {
  const listId = useId();
  const [openItem, setOpenItem] = useState('cloud');

  return (
    <div className="list-showcase__accordion-list">
      {accordionItems.map(item => {
        const isOpen = openItem === item.id;
        const panelId = `${listId}-${item.id}`;
        return (
          <AccordionListItem
            key={item.id}
            id={panelId}
            label={item.label}
            content={item.content}
            isOpen={isOpen}
            onToggle={() => setOpenItem(isOpen ? null : item.id)}
          />
        );
      })}
    </div>
  );
}

function GeneralList() {
  return (
    <GeneralListItem href="/#who-we-are" label="Global team" value="600,000+ professionals across 55 countries" />
  );
}

function ArticleList() {
  return (
    <div className="list-showcase__articles">
      <ArticleListItem href="/insights" title="Building the intelligent enterprise with human ingenuity" tags={['Insight', 'AI']} readTime="6 min read" />
      <div className="list-showcase__article-cards">
        <ArticleListItem variant="card" href="/insights" title="Designing a future-ready cloud" tags={['Research', 'Technology']} />
        <ArticleListItem variant="card" href="/insights" title="Making every customer interaction count" tags={['Case study', 'Banking']} />
      </div>
    </div>
  );
}

function IndustryList() {
  return (
    <IndustryListItem href="/what-we-do" title="Banking" description="Create simpler customer experiences and more resilient digital operations." />
  );
}

function ListGroup({ title, children, className = '' }) {
  return (
    <section className={`list-showcase__group ${className}`.trim()} aria-label={title}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export default function ListShowcase() {
  return (
    <section className="components-directory__section list-showcase" aria-labelledby="components-lists-title">
      <div className="components-directory__inner">
        <h2 id="components-lists-title">Lists</h2>
        <div className="list-showcase__groups">
          <ListGroup title="Text and arrow" className="list-showcase__group--narrow">
            <TextArrowList />
          </ListGroup>
          <ListGroup title="Accordion" className="list-showcase__group--narrow">
            <AccordionList />
          </ListGroup>
          <ListGroup title="General">
            <GeneralList />
          </ListGroup>
          <ListGroup title="Article">
            <ArticleList />
          </ListGroup>
          <ListGroup title="Industry">
            <IndustryList />
          </ListGroup>
        </div>
      </div>
    </section>
  );
}