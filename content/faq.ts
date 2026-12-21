/**
 * Written as real questions. "short" is the direct 1-2 sentence answer (what a snippet or voice answer reads);
 * "detail" follows it. Keep every claim true of the product.
 */
export type Faq = { q: string; short: string; detail: string };

export const FAQS: Faq[] = [
  {
    q: "What is LinkPocket?",
    short: "LinkPocket is a bookmark manager for web links and AI conversations. It saves pages from any browser and your ChatGPT, Claude, Gemini and Perplexity chats, and lets you organize and search them in one place.",
    detail: "You can group saved items into collections, add tags, search by text, read articles in a clean reader view, and open everything again from any device.",
  },
  {
    q: "Is LinkPocket free?",
    short: "Yes. The Free plan costs nothing, needs no credit card, and includes up to 100 links, 10 collections and the AI Workspace.",
    detail: "Pro ($6 a month or $60 a year) removes the limits and adds full-text search and the read-later reader view. Team ($20 a month or $200 a year) adds five seats.",
  },
  {
    q: "How do I save a link or an AI chat?",
    short: "Paste the address into LinkPocket, or click the browser extension on the page you want to keep.",
    detail: "Pages from chatgpt.com, claude.ai, gemini.google.com and perplexity.ai are recognized automatically and labeled with their platform, so AI conversations are kept separate from ordinary web pages.",
  },
  {
    q: "Can LinkPocket save ChatGPT, Claude, Gemini and Perplexity conversations?",
    short: "Yes. LinkPocket saves the address of each conversation, labels it with the AI platform, and lets you group chats into projects with a timeline.",
    detail: "You can also save a prompt library with {{variables}}, and save text you highlight on a page as an AI output. LinkPocket does not read the conversation itself: it stores the link and the text you choose to save.",
  },
  {
    q: "Is there a browser extension?",
    short: "Yes. The LinkPocket extension works in Chrome and Edge and saves the current tab with a note, tags and a collection.",
    detail: "Click the toolbar button or press Alt+Shift+S, or right-click a link or page. Nothing is saved until you click, and the extension reads only the text you select.",
  },
  {
    q: "Can I import my bookmarks from Chrome, Firefox, Pocket or Raindrop?",
    short: "Yes. LinkPocket imports bookmark files from Chrome, Firefox, Edge and Safari, Pocket exports, Raindrop CSV files, and any CSV with a url column.",
    detail: "Folders become collections, tags and dates are kept, and duplicates are skipped, so importing the same file twice is safe. You can export everything again as HTML, CSV or JSON.",
  },
  {
    q: "Does LinkPocket work offline or as a read-later app?",
    short: "LinkPocket has a read-later reader view that stores a clean, ad-free copy of an article, but it needs an internet connection to open.",
    detail: "The reader view is part of Pro. It tracks your reading progress and shows the estimated reading time. Pages that need a login or block automated access cannot be extracted, and the reader then links to the original.",
  },
  {
    q: "Is my data private?",
    short: "Your saved links and notes are visible only to your account, and LinkPocket does not sell your data or show ads.",
    detail: "Passwords are stored as hashes, never in plain text. Payments are handled by our payment provider, so card numbers never reach LinkPocket. See the Privacy Policy for exactly what is collected.",
  },
  {
    q: "How do I cancel or get a refund?",
    short: "You can cancel at any time from the Billing page, and your paid plan stays active until the end of the period you paid for.",
    detail: "Refunds are covered by the Refund Policy. After cancelling, your account moves to the Free plan and your links are kept, but you cannot add new ones beyond the Free limits.",
  },
  {
    q: "Can I export my data?",
    short: "Yes. You can export all your links as bookmarks HTML, CSV or JSON from Import / Export, on any plan.",
    detail: "The HTML and CSV files can be imported into other bookmark tools or back into LinkPocket. Your data is never locked in.",
  },
];
