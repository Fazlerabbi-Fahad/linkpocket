export type Feature = { id: string; title: string; short: string; detail: string; icon: string };

export const FEATURES: Feature[] = [
  { id: "save-links", icon: "link", title: "Save links in one click", short: "Paste an address or use the extension. LinkPocket adds the title, icon, description and preview image for you.", detail: "Page previews are fetched safely by our server, so saving a link never exposes your own network. Add notes, mark favorites and track what you have read." },
  { id: "collections", icon: "folder", title: "Collections", short: "Group links into collections and nested folders that match how you work.", detail: "Every account starts with an Unsorted collection. Move links between collections in bulk, and turn a collection into a project when it holds AI work." },
  { id: "search", icon: "search", title: "Tags and full-text search", short: "Tag anything, filter by tag, status or collection, and search across titles, notes and descriptions.", detail: "Search matches whole words with English stemming, ranks title and tag matches first, and only ever searches your own links. Full-text search is part of Pro." },
  { id: "reader", icon: "book", title: "Read-later reader view", short: "Turn a saved article into a clean, distraction-free page you can read in light, sepia or dark.", detail: "LinkPocket stores a sanitized copy of the article text, remembers where you stopped, and shows the reading time. Part of Pro." },
  { id: "import-export", icon: "transfer", title: "Import and export", short: "Bring your bookmarks from Chrome, Firefox, Edge, Safari, Pocket or Raindrop, and take them with you whenever you like.", detail: "Imports keep folders, tags and dates and skip duplicates. Export to bookmarks HTML, CSV or JSON on every plan." },
  { id: "extension", icon: "extension", title: "Browser extension", short: "Save the current tab from Chrome or Edge with a note, tags and collection, or right-click any link.", detail: "Press Alt+Shift+S to save. Nothing is sent until you click, and the extension only reads text you select. Connect it with one click and revoke it any time." },
  { id: "ai-workspace", icon: "sparkles", title: "AI workspace", short: "Keep your ChatGPT, Claude, Gemini and Perplexity conversations in one searchable timeline, grouped into projects.", detail: "Conversations are labeled by platform, purpose and status. Build a prompt library with {{variables}}, copy a prompt in a click, and save highlighted text as an AI output." },
  { id: "qr-codes", icon: "qr", title: "QR codes", short: "Turn any saved link into a QR code you can download or copy, to open it on your phone or share it in print.", detail: "QR codes are generated in your browser, on a white background with a quiet zone so phones scan them reliably, even in dark mode." },
  { id: "dark-mode", icon: "moon", title: "Dark and light mode", short: "Choose light, dark or follow your device. Your choice follows you across devices.", detail: "Colors meet WCAG AA contrast in both themes, and text is set in Roboto at readable sizes on phones and desktops." },
];

/** For the "who it's for" section and llms.txt. */
export const WHO_FOR = [
  { who: "Researchers and students", why: "Collect sources in collections, tag them, and find a quote later with full-text search." },
  { who: "Developers and makers", why: "Keep docs, issues and snippets together, and file ChatGPT, Claude and Gemini conversations by project." },
  { who: "AI power users", why: "Never lose a good conversation again: every chat is labeled by platform and kept in a searchable timeline with your prompts." },
  { who: "Readers", why: "Save articles for later and read them in a clean reader view, with your progress remembered." },
  { who: "Small teams", why: "The Team plan gives five people one place to keep what they find." },
];

/** An honest comparison with the tool most people start with. */
export const VS_BROWSER = [
  { topic: "Saving AI chats", browser: "Saved as plain bookmarks, with no label", pocket: "Recognized and labeled as ChatGPT, Claude, Gemini or Perplexity, grouped into projects" },
  { topic: "Finding things later", browser: "Search titles and addresses", pocket: "Tags, collections and full-text search across notes and descriptions (Pro)" },
  { topic: "Reading articles", browser: "Open the original page", pocket: "Clean reader view with saved progress (Pro)" },
  { topic: "Moving your data", browser: "Export from one browser, import into another", pocket: "Import from browsers, Pocket and Raindrop; export to HTML, CSV or JSON" },
];
