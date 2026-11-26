import { ARTICLE_ITEMS, BANKING_FEATURE } from '../data/content.js';
import { NEWS_RELEASE_ITEMS } from '../data/feeds.js';
import bankingPage from '../data/bankingPage.json' with { type: 'json' };
import JOURNEYS from '../data/canvasJourneys.json' with { type: 'json' };

const BANKING_JOURNEY = JOURNEYS['banking-capabilities'];
const JOURNEY_FEED_IDS = new Set(BANKING_JOURNEY.rail);

export const CANVAS_CONTENT = [
  ...ARTICLE_ITEMS.map(item => ({ ...item, kind: 'article' })),
  {
    ...BANKING_FEATURE, id: 'banking-modernisation', kind: 'article', category: 'Banking', readTime: '14m',
    description: 'Explore how technology can support resilient banking operations and core modernisation.',
  },
  {
    id: 'cloud-foundation', kind: 'theme', eyebrow: 'Cloud modernisation',
    title: 'The foundation for what comes next',
    description: 'Build a cloud foundation that helps your business adapt, innovate and grow.',
    image: '/assets/theme-cloud-modernisation.png',
    imagePosition: { left: '-3.52%', top: '-17.54%', width: '107.04%', height: '117.53%' },
    backgroundColor: '#20293c', labelColor: '#0c0c0d', headingColor: '#0c0c0d', bodyColor: '#0c0c0d',
  },
  {
    id: 'streaming-growth', kind: 'case-study', image: '/assets/case-verizon.png',
    company: 'Verizon', industry: 'Streaming', title: 'Audience growth in a stagnant streaming market',
  },
  ...bankingPage.insights.articles.map(item => ({ ...item, kind: 'article', href: `${BANKING_JOURNEY.cardHref}#insights` })),
  ...bankingPage.customerStory.items.map(item => ({ ...item, kind: 'case-study', href: BANKING_JOURNEY.cardHref })),
  ...NEWS_RELEASE_ITEMS.filter(item => JOURNEY_FEED_IDS.has(item.id)).map(item => ({ ...item, kind: 'article' })),
];

const CAPABILITY_INTENT = /capabilit|tell me about|overview|what (?:can|do|does) (?:you|tcs)|what (?:services|solutions)|how (?:do|does) (?:you|tcs) (?:help|support)/;

function sentence(text) {
  return text.replace(/\.?$/, '.');
}

function createBankingCapabilitiesAnswer() {
  const list = items => items.map(item => `- **${item.title}.** ${sentence(item.description ?? item.summary)}`).join('\n');
  return [
    ...BANKING_JOURNEY.overview,
    `### ${BANKING_JOURNEY.forcesTitle}\n\n${list(BANKING_JOURNEY.forces)}`,
    `### ${BANKING_JOURNEY.segmentsTitle}\n\n${list(bankingPage.segments.items)}`,
    `### ${BANKING_JOURNEY.nextStepTitle}\n\n${BANKING_JOURNEY.nextStep}`,
  ].join('\n\n');
}

const TOPICS = {
  banking: {
    name: 'banking', ids: ['banking-modernisation', 'sovereign-cloud', 'remote-workforce', 'agentic-hr'],
    refinements: ['Show me the lowest risk use cases', 'Focus on UK regulation', 'Explain the role of human oversight', 'Create a phased roadmap'],
  },
  cloud: {
    name: 'cloud modernisation', ids: ['cloud-foundation', 'sovereign-cloud', 'banking-modernisation', 'remote-workforce'],
    refinements: ['Compare migration approaches', 'Focus on security and data residency', 'How should we measure value?', 'Create a phased roadmap'],
  },
  manufacturing: {
    name: 'manufacturing', ids: ['factory-floor', 'remote-workforce', 'cloud-foundation', 'agentic-hr'],
    refinements: ['Show me digital twin use cases', 'Focus on factory logistics', 'How should we measure value?', 'Create a phased roadmap'],
  },
  careers: {
    name: 'careers', ids: ['remote-workforce', 'agentic-hr', 'cloud-foundation', 'banking-modernisation'],
    refinements: ['How do I find open roles?', 'What skills should I build?', 'Explore AI and cloud careers', 'Tell me about life at TCS'],
  },
  investors: {
    name: 'investor information', ids: ['banking-modernisation', 'sovereign-cloud', 'factory-floor', 'streaming-growth'],
    refinements: ['Where can I find financial results?', 'Where are shareholder resources?', 'Explore TCS capabilities', 'Speak to an expert'],
  },
  general: {
    name: 'enterprise transformation', ids: ['factory-floor', 'cloud-foundation', 'remote-workforce', 'streaming-growth'],
    refinements: ['Explore AI and data', 'Modernise our cloud', 'Show me industry examples', 'Create a phased roadmap'],
  },
};

export function getSupportingContent(ids = []) {
  return [...new Set(ids)].map(id => CANVAS_CONTENT.find(item => item.id === id)).filter(Boolean);
}

export function detectTopic(messages) {
  const prompts = messages.filter(message => message.role === 'user');
  for (const message of [...prompts].reverse()) {
    const text = message.content.toLowerCase();
    if (/bank|financial services|retail lending/.test(text)) return 'banking';
    if (/career|job|skills|vacanc|work at tcs|life at tcs|(?:find|open|available|search|apply).{0,30}\broles?\b|\broles? (?:at|with) tcs/.test(text)) return 'careers';
    if (/invest|shareholder|financial results|annual report/.test(text)) return 'investors';
    if (/manufactur|factory|digital twin|logistics/.test(text)) return 'manufacturing';
    if (/cloud|migration|data residency/.test(text)) return 'cloud';
  }
  return 'general';
}

export function createPreviewAnswer(messages) {
  const prompt = [...messages].reverse().find(message => message.role === 'user')?.content.trim() ?? '';
  const topic = detectTopic(messages);
  const config = TOPICS[topic];
  const latest = prompt.toLowerCase();
  let answer;
  let journey = null;

  if (/roadmap|phased|implementation plan/.test(latest)) {
    answer = `A practical roadmap for ${config.name} should connect a small, measurable pilot to a clear operating model.\n\n### A phased approach\n\n1. **Discover and prioritise.** Agree the business outcome, map the current workflow and establish a baseline for cost, quality and time.\n2. **Design the controls.** Define approved data, access permissions, human decision points and the evidence you need to retain.\n3. **Run a bounded pilot.** Test with a limited user group and representative scenarios before expanding access.\n4. **Evaluate and scale.** Compare results with the baseline, review exceptions and expand only when the controls and operating model are ready.\n\n### What to measure\n\nTrack completion time, error rates, user adoption and the quality of escalations alongside the business outcome. Keep a named owner for every stage.`;
  } else if (/lowest risk|low.risk|safest|bounded/.test(latest)) {
    answer = `For ${config.name}, the lowest-risk starting points keep people responsible for decisions and use approved information in a bounded workflow.\n\n### Good candidates for a first pilot\n\n- **Knowledge retrieval:** help employees find relevant policies and procedures, with links back to the original material.\n- **Document summarisation:** draft summaries for review rather than automatically changing a customer or operational record.\n- **Case preparation:** assemble a timeline, highlight missing information and suggest next steps to a trained reviewer.\n- **Workflow coordination:** route tasks and reminders within clearly defined permissions.\n\nAvoid starting with autonomous decisions that affect credit, pricing, customer eligibility or other high-impact outcomes.\n\n### A useful first experiment\n\nChoose one workflow, define a human approval point and compare the pilot with the existing process. Include failure scenarios and escalation tests, not just successful cases.`;
  } else if (/uk regulation|regulat|compliance|data residency|security/.test(latest)) {
    answer = `For a ${config.name} initiative, treat regulatory and security requirements as design inputs, not a final sign-off.\n\n### Questions to resolve early\n\n- **Accountability:** who owns the outcome, approves deployment and reviews exceptions?\n- **Data protection:** what information is necessary, where is it processed and how are access and retention controlled?\n- **Operational resilience:** how will the service be monitored, tested, paused and recovered?\n- **Human oversight:** which decisions require approval, and can reviewers inspect the evidence?\n- **Auditability:** can you reconstruct the inputs, actions, tool calls and final decision?\n\nFor UK financial services, involve your legal, compliance and risk teams to identify the current FCA, PRA and data-protection obligations that apply to your specific use case. This preview is general guidance, not legal advice or a statement of regulatory approval.`;
  } else if (/human|oversight|accountab/.test(latest)) {
    answer = `Human oversight should be explicit in the design of a ${config.name} workflow. It is not enough to add a reviewer after an automated process is already making decisions.\n\n### Design for meaningful control\n\n- Give reviewers the original evidence, not only an AI-generated conclusion.\n- Define the decisions an agent may suggest, the actions it may take and the situations it must escalate.\n- Make it easy to reject, correct or pause a recommendation.\n- Record approvals and exceptions so teams can learn from them.\n\n### Keep responsibility clear\n\nName a business owner and an operational owner. Review both performance and failure cases regularly, and increase autonomy only when the evidence supports it.`;
  } else if (topic === 'banking' && CAPABILITY_INTENT.test(latest)) {
    journey = BANKING_JOURNEY;
    answer = createBankingCapabilitiesAnswer();
  } else if (topic === 'banking') {
    answer = `Banks can adopt agentic AI responsibly by treating governance as part of the operating architecture, rather than a control added after deployment. Start with bounded use cases where agents support employees instead of making autonomous customer or financial decisions.\n\n### Five foundations for a practical approach\n\n- **Start with bounded use cases.** Prioritise document summarisation, case preparation, knowledge retrieval and workflow coordination.\n- **Keep people accountable.** Require human approval for decisions affecting customers, credit, pricing, fraud outcomes or regulatory obligations.\n- **Define explicit permissions.** Specify the data and tools each agent can access, the changes it can suggest and the situations it must escalate.\n- **Make actions traceable.** Record inputs, tool calls, decisions and hand-offs so outcomes can be explained and reviewed.\n- **Test continuously.** Monitor accuracy, bias, drift, data leakage and unexpected behaviour before and after deployment.\n\n### Where to begin\n\nAn agent-assisted complaints workflow is one possible starting point. An agent could collect relevant records, identify applicable policy and construct a case timeline, while the case handler reviews the evidence and approves the customer outcome.\n\nExpand autonomy only when monitoring, controls and accountability are proportionate to the potential impact.`;
  } else if (topic === 'cloud') {
    answer = `Cloud modernisation works best when it starts with a business outcome rather than a migration target. Identify where resilience, delivery speed, data access or cost is limiting the business, then choose the changes that address that constraint.\n\n### Shape the modernisation plan\n\n- **Assess the estate:** map applications, dependencies, data classifications and operational ownership.\n- **Choose the right treatment:** retain, rehost, replatform or refactor according to the value and risk of each workload.\n- **Build a secure foundation:** define identity, networking, data residency, observability and recovery requirements.\n- **Modernise incrementally:** move a bounded workload, validate it and use the lessons to improve the next wave.\n\n### Keep the outcome measurable\n\nTrack release frequency, recovery time, availability and unit cost alongside business adoption. The related content below offers starting points for exploring cloud and data-led transformation.`;
  } else if (topic === 'manufacturing') {
    answer = `For manufacturing, begin with a specific operational constraint: material flow, maintenance, quality or energy use. A digital twin or AI workflow is useful when it helps teams understand that constraint and test a better way of working.\n\n### A practical starting point\n\n1. Map the process and establish a baseline using reliable operational data.\n2. Select a bounded line, site or logistics workflow for the pilot.\n3. Connect the relevant data and validate the model with the people who operate the process.\n4. Test proposed changes before applying them, with clear approval and rollback steps.\n\n### Measure operational value\n\nUse metrics such as throughput, downtime, waste, travel distance and quality. Avoid assuming that a result from one site will transfer unchanged to another.`;
  } else if (topic === 'careers') {
    answer = `You can explore TCS opportunities by starting with the type of work, location and experience level that fit your goals.\n\n### Find the right opportunity\n\n- Use the [official TCS careers site](https://www.tcs.com/careers) to search current vacancies and local hiring programmes.\n- Compare the role requirements with evidence from your projects, technical work and industry experience.\n- For AI and cloud roles, build examples that show how you solve real problems, handle data responsibly and work with other teams.\n\nCurrent openings, eligibility and application steps vary by country and programme. This preview cannot confirm vacancies, accept an application or book an interview. Use the official careers site for those actions.`;
  } else if (topic === 'investors') {
    answer = `For current TCS financial and shareholder information, use the [official investor relations site](https://www.tcs.com/investor-relations). It provides the published reports and announcements you should rely on for time-sensitive information.\n\n### Useful starting points\n\n- Published quarterly results and presentations.\n- Annual reports and corporate-governance disclosures.\n- Shareholder resources and official announcements.\n\nThis preview does not have a live financial-data feed and does not provide investment advice. The related content below is about TCS capabilities, not a substitute for published financial disclosures.`;
  } else if (/speak|expert|contact|session|challenge/.test(latest)) {
    answer = `A useful first conversation starts with the challenge you want to solve, the outcome you need and the constraints your team is working within.\n\n### Prepare a focused brief\n\n- Describe the current process and the problem it creates.\n- Identify the business outcome and how you would measure improvement.\n- Share the relevant industry, location, timeline and data or technology constraints.\n- Note the teams who need to be involved in the decision.\n\nYou can use the [official TCS contact page](https://www.tcs.com/contact-us) to reach the appropriate team. This preview can help shape your brief, but cannot book a meeting or submit your details on your behalf.`;
  } else {
    answer = `A useful starting point is to connect your question to a specific business outcome. TCS capabilities span AI and data, cloud modernisation, customer experience and industry-led transformation.\n\n### Frame the opportunity\n\n- **Start with the problem:** which workflow, customer need or operational constraint matters most?\n- **Establish a baseline:** how do you measure performance today?\n- **Check readiness:** what data, skills, systems and controls are already in place?\n- **Choose a bounded next step:** test the approach before making a wider commitment.\n\nThe related content below offers examples to explore. Tell me your industry and the outcome you want to achieve, and we can narrow the discussion.\n\nThis is a local preview using a small website content catalog, not a live search of TCS systems.`;
  }

  return {
    answer, topic, source: 'preview',
    supportingIds: journey?.rail ?? config.ids,
    refinements: journey?.refinements ?? config.refinements,
    ...(journey && { journey: 'banking-capabilities', railTitle: journey.railTitle }),
  };
}