# Canvas answer experience

Open `/canvas`, or submit a homepage prompt or a footer quick-link pill. Conversations are kept in the current browser session. New conversation clears that history.

## Responses

The default is an explicitly labelled local preview. It selects a topic, carries context into refinements, and returns a structured answer plus real supporting items from the site's small content catalog. It is not a connection to TCS internal knowledge or Adobe Brand Concierge.

For live generated answers, configure `.env.local` using the variables in `.env.example`, then restart `npm run dev`. `CANVAS_API_KEY` stays on the server; never use a `VITE_` variable for a secret. The default provider is OpenAI, and other OpenAI-compatible chat-completion endpoints can use `CANVAS_API_BASE_URL` and `CANVAS_MODEL`. Usage may incur provider charges. Real-provider access requires your own credentials and was not verified without them.

Vite serves `/api/canvas` during development and preview. A static production build does not include that API. Run `npm run canvas:server` behind a reverse proxy for `/api/canvas`, or deploy the handler with your server platform. Add authentication, rate limiting, consent, monitoring and a production privacy/security review before exposing a credential-backed endpoint publicly.

## Curated journeys

`src/data/canvasJourneys.json` holds curated answers that are served even when `CANVAS_API_KEY` is set, so no provider call is made. `banking-capabilities` answers prompts such as "Tell me about your banking capabilities": overview, forces, next step and refinements come from that file, segments come from `src/data/bankingPage.json`, and `rail` lists the further-reading card ids (Banking page items or `news-releases` feed ids). Capability-style wording is matched in `src/lib/canvasResponse.js`. Other banking prompts keep the agentic AI answer.

## Adobe integration

`server/canvas-api.mjs` owns the provider connection. An Adobe Brand Concierge adapter should return the same response contract: `answer` (Markdown), `source`, `supportingIds`, `refinements` and `topic`. Keep conversation state and the page independent of provider credentials and SDK details. The current UI progressively reveals completed responses; the optional model request is not token-streamed from the provider.

Supporting cards are related website content, not generated citations. Live prompts include only the selected catalog snippets as context, not a live crawl of tcs.com.

## Checks

`node --test src/lib/canvasNavigation.test.js src/lib/canvasResponse.test.js server/canvas-api.test.mjs`

`npm run build`