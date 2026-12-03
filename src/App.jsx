import React, { useMemo, useRef, useState } from "react";
import { createDocxBlob, createPptxBlob, createXlsxBlob, extractOfficeContent } from "./localDocumentTools";

const tools = [
  { id: "merge", title: "Merge PDF", description: "Combine multiple PDFs into one.", category: "Organize PDF", icon: "merge", color: "lavender", accept: ".pdf", multiple: true },
  { id: "split", title: "Split PDF", description: "Create separate PDFs from page ranges.", category: "Organize PDF", icon: "split", color: "peach", accept: ".pdf" },
  { id: "delete", title: "Remove pages", description: "Delete selected pages from a PDF.", category: "Organize PDF", icon: "delete", color: "pink", accept: ".pdf" },
  { id: "extract", title: "Extract pages", description: "Save selected pages as a new PDF.", category: "Organize PDF", icon: "extract", color: "blue", accept: ".pdf" },
  { id: "reorder", title: "Organize PDF", description: "Reorder pages in a PDF.", category: "Organize PDF", icon: "reorder", color: "green", accept: ".pdf" },
  { id: "scan-to-pdf", title: "Scan to PDF", description: "Make a PDF from camera photos or scans.", category: "Organize PDF", icon: "scan", color: "peach", accept: "image/png,image/jpeg,image/jpg", multiple: true },
  { id: "compress", title: "Compress PDF", description: "Try PDF optimization and use a rasterized copy only if it is smaller.", category: "Optimize PDF", icon: "compress", color: "green", accept: ".pdf" },
  { id: "repair", title: "Repair PDF", description: "Try to reopen and resave a readable PDF.", category: "Optimize PDF", icon: "repair", color: "green", accept: ".pdf" },
  { id: "ocr", title: "OCR PDF", description: "Recognize English text in scanned pages and add a searchable text layer.", category: "Optimize PDF", icon: "text", color: "green", accept: ".pdf" },
  { id: "jpg-to-pdf", title: "JPG to PDF", description: "Create a PDF from JPG or PNG images.", category: "Convert to PDF", icon: "image", color: "peach", accept: "image/png,image/jpeg,image/jpg", multiple: true },
  { id: "word-to-pdf", title: "Word to PDF", description: "Create a readable PDF from DOCX text; original layout is not preserved.", category: "Convert to PDF", icon: "word", color: "blue", accept: ".docx" },
  { id: "powerpoint-to-pdf", title: "PowerPoint to PDF", description: "Create text-based PDF pages from PPTX slides; slide design is not preserved.", category: "Convert to PDF", icon: "powerpoint", color: "peach", accept: ".pptx" },
  { id: "excel-to-pdf", title: "Excel to PDF", description: "Print readable cell contents from an XLSX workbook to a simple PDF.", category: "Convert to PDF", icon: "excel", color: "green", accept: ".xlsx" },
  { id: "html-to-pdf", title: "HTML to PDF", description: "Create a simple text PDF from an HTML file without running scripts.", category: "Convert to PDF", icon: "html", color: "yellow", accept: ".html,.htm" },
  { id: "pdf-to-jpg", title: "PDF to JPG", description: "Export PDF pages as JPG images.", category: "Convert from PDF", icon: "image", color: "blue", accept: ".pdf" },
  { id: "pdf-to-word", title: "PDF to Word", description: "Export selectable text to an editable DOCX; page layout is not preserved.", category: "Convert from PDF", icon: "word", color: "blue", accept: ".pdf" },
  { id: "pdf-to-powerpoint", title: "PDF to PowerPoint", description: "Create editable text slides from selectable PDF text.", category: "Convert from PDF", icon: "powerpoint", color: "peach", accept: ".pdf" },
  { id: "pdf-to-excel", title: "PDF to Excel", description: "Export selectable text lines to an XLSX sheet; tables are not inferred.", category: "Convert from PDF", icon: "excel", color: "green", accept: ".pdf" },
  { id: "pdf-to-pdfa", title: "PDF/A readiness", description: "Check basic archival metadata; this report cannot certify PDF/A compliance.", category: "Convert from PDF", icon: "pdfa", color: "blue", accept: ".pdf" },
  { id: "rotate", title: "Rotate PDF", description: "Turn all or selected pages.", category: "Edit PDF", icon: "rotate", color: "yellow", accept: ".pdf" },
  { id: "page-numbers", title: "Add page numbers", description: "Number pages along the bottom.", category: "Edit PDF", icon: "number", color: "pink", accept: ".pdf" },
  { id: "watermark", title: "Add watermark", description: "Stamp text diagonally across pages.", category: "Edit PDF", icon: "watermark", color: "pink", accept: ".pdf" },
  { id: "crop", title: "Crop PDF", description: "Set equal visible crop margins on every page.", category: "Edit PDF", icon: "crop", color: "pink", accept: ".pdf" },
  { id: "edit", title: "Edit PDF", description: "Add a text line to every page.", category: "Edit PDF", icon: "edit", color: "pink", accept: ".pdf" },
  { id: "forms", title: "PDF Forms", description: "Fill supported interactive text, choice, and checkbox fields.", category: "Edit PDF", icon: "forms", color: "pink", accept: ".pdf" },
  { id: "unlock", title: "Unlock PDF", description: "Remove a password from a PDF you own or are authorized to modify.", category: "PDF Security", icon: "unlock", color: "blue", accept: ".pdf" },
  { id: "protect", title: "Protect PDF", description: "Encrypt a PDF with user and owner passwords.", category: "PDF Security", icon: "protect", color: "blue", accept: ".pdf" },
  { id: "sign", title: "Sign PDF", description: "Place a signature image (not a digital certificate).", category: "PDF Security", icon: "sign", color: "blue", accept: ".pdf,image/png,image/jpeg", multiple: true },
  { id: "redact", title: "Redact PDF", description: "Black out matching selectable text by flattening pages to images.", category: "PDF Security", icon: "redact", color: "blue", accept: ".pdf" },
  { id: "compare", title: "Compare PDF", description: "Compare page counts and selectable text.", category: "PDF Security", icon: "compare", color: "blue", accept: ".pdf", multiple: true },
  { id: "summarize", title: "PDF Summarizer", description: "AI-assisted PDF summaries are planned for a future release.", category: "PDF Intelligence", icon: "ai", color: "lavender", accept: ".pdf", planned: true },
  { id: "translate", title: "Translate PDF", description: "Improved PDF translation is planned for a future release.", category: "PDF Intelligence", icon: "translate", color: "lavender", accept: ".pdf", planned: true },
  { id: "pdf-to-markdown", title: "PDF to Markdown", description: "Extract selectable text into Markdown.", category: "PDF Intelligence", icon: "text", color: "lavender", accept: ".pdf" },
  { id: "pdf-to-text", title: "PDF to text", description: "Extract selectable text to a TXT file.", category: "PDF Intelligence", icon: "text", color: "yellow", accept: ".pdf" },
  { id: "details", title: "PDF details", description: "Check page count and document metadata.", category: "PDF Intelligence", icon: "details", color: "lavender", accept: ".pdf" },
];

const categories = ["All tools", "Organize PDF", "Optimize PDF", "Convert to PDF", "Convert from PDF", "Edit PDF", "PDF Security", "PDF Intelligence"];
const supportEmail = "codeinsoul@gmail.com";

function Icon({ name, size = 22 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const shapes = {
    merge: <><rect x="3.5" y="3.5" width="11" height="14" rx="2" /><path d="M9 20.5h8a2 2 0 0 0 2-2v-11" /><path d="M8 8h2.5M8 12h3M16.5 12l2 2 2-2M18.5 14v-5" /></>,
    split: <><rect x="3.5" y="3.5" width="11" height="14" rx="2" /><path d="M9 20.5h8a2 2 0 0 0 2-2v-11M8 8h2.5M8 12h3M16.5 9l2-2 2 2M18.5 7v5" /></>,
    extract: <><path d="M5 3.5h9l5 5v12H5z" /><path d="M14 3.5v5h5M8 13h8M8 16h5" /><path d="m15 19 2 2 3-3" /></>,
    delete: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7" /><path d="m10 11 4 4m0-4-4 4" /></>,
    rotate: <><path d="M20 11a8 8 0 0 0-14-5L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2" /><path d="M20 20v-4h-4" /></>,
    reorder: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="m4 6 1.5-1.5V9M4 13l1.5-1.5V16M4 20h3" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 15-5-5L5 20" /></>,
    watermark: <><path d="M4 20 20 4M7 4h13v13" /><path d="M4 8v12h12" /></>,
    number: <><path d="M4 7h3l-2 5h3M5 18h4l-2 2H5" /><path d="M12 7h8M12 12h8M12 17h8" /></>,
    text: <><path d="M4 5h16M12 5v14M8 19h8M7 9h10" /></>,
    crop: <><path d="M7 3v14a2 2 0 0 0 2 2h12M3 7h14a2 2 0 0 1 2 2v12" /></>,
    edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" /><path d="m13.5 6.5 4 4" /></>,
    scan: <><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3M7 12h10" /></>,
    compress: <><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3" /><path d="m8 8 4 4 4-4m-4 4V3m0 18v-5m0 0-4-4m4 4 4-4" /></>,
    repair: <><path d="m14 7 3 3m-8 8 8-8 3-3-3-3-3 3-8 8-1 4 4-1Z" /><path d="M4 4v4h4" /></>,
    sign: <><path d="M4 19c4 0 5-6 7-6s-1 6 2 6 4-4 7-4M5 5l2 2m0-2L5 7" /></>,
    compare: <><rect x="3" y="4" width="8" height="16" rx="1" /><rect x="13" y="4" width="8" height="16" rx="1" /><path d="M6 8h2m-2 4h2m8-4h2m-2 4h2" /></>,
    forms: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h3m2 0h3m-8 4h8" /></>,
    word: <><path d="M5 3h9l5 5v13H5zM14 3v5h5" /><path d="m8 12 1 5 1.5-3 1.5 3 1-5" /></>,
    powerpoint: <><path d="M5 3h9l5 5v13H5zM14 3v5h5" /><circle cx="11" cy="14" r="3" /><path d="M11 14v-3" /></>,
    excel: <><path d="M5 3h9l5 5v13H5zM14 3v5h5" /><path d="m8 12 4 5m0-5-4 5m6-4h2m-2 3h2" /></>,
    html: <><path d="m8 5-5 7 5 7m8-14 5 7-5 7m-2-16-4 18" /></>,
    pdfa: <><path d="M5 3h9l5 5v13H5zM14 3v5h5" /><path d="M8 16v-5h2a1.5 1.5 0 0 1 0 3H8m5 2v-5h1a2.5 2.5 0 0 1 0 5h-1" /></>,
    unlock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 7.5-2" /><path d="M12 14v3" /></>,
    protect: <><path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" /><path d="M9 11V9a3 3 0 0 1 6 0v2m-6 0h6v5H9z" /></>,
    redact: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M6 10h12v5H6zM7 7h5" /></>,
    ai: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
    translate: <><path d="M4 5h10M9 3v2m4 0c-.5 4-3 7-7 9m1-7c.5 2 2 4 5 6M15 20l3-8 3 8m-5-2h4" /></>,
    details: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  };
  return <svg {...common}>{shapes[name] ?? shapes.details}</svg>;
}

function parsePages(value, pageCount) {
  const items = value.split(",").map((part) => part.trim());
  if (!value.trim() || items.some((item) => !item)) {
    throw new Error("Enter page numbers or ranges separated by commas.");
  }
  const pages = [];
  for (const item of items) {
    const match = item.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`“${item}” is not a valid page number or range.`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
    }
    for (let page = start; page <= end; page += 1) pages.push(page - 1);
  }
  return [...new Set(pages)];
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Your browser could not create the page image."));
    }, type, quality);
  });
}

const infoPages = {
  about: {
    title: "About Paperkit",
    description: "Straightforward PDF utilities, designed to work in your browser.",
    content: (
      <>
        <p>Paperkit is an independent set of free tools for everyday PDF tasks. The tools are designed to run in your browser, so the PDF you select is processed on your device rather than uploaded to a Paperkit file-processing server.</p>
        <h2>What you can do</h2>
        <p>Combine documents, split or rearrange pages, remove or extract pages, crop margins, add page numbers or a text watermark, place a signature image, convert JPG and PNG images to PDF, export pages as JPG, compare selectable text, and inspect document details.</p>
        <p>Additional browser-based tools include OCR, lossy image-based compression, simple text-first Office conversions, PDF form filling, password protection, and text redaction. Improved AI-assisted summarization and translation are planned for a future release and are not currently available. Formatting may not be preserved by Office conversions. The PDF/A tool checks basic metadata only and does not certify archival compliance.</p>
        <h2>Designed for clarity</h2>
        <p>Each tool explains its inputs and output. PDF-to-text extracts text already present in a document; it does not perform OCR on scanned pages. Browser memory and the PDF format can limit processing of very large, encrypted, or damaged files.</p>
        <h2>Independent service</h2>
        <p>Paperkit is a product name operated by an individual based in India; it is not presented as a registered company. Paperkit is not affiliated with or endorsed by Google, Adobe, or any PDF software vendor. For questions, visit <a href="/contact">Contact</a>.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy Policy",
    description: "What Paperkit processes when you visit and use the PDF tools.",
    content: (
      <>
        <p><strong>Publisher:</strong> Paperkit (a product name operated by an individual in India). <strong>Privacy contact:</strong> <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
        <h2>PDF files and generated results</h2>
        <p>When you choose a PDF or image, the tools process it in your browser using client-side libraries. The file contents are not sent to Paperkit for processing, and Paperkit does not receive or store the original file or the generated result. Temporary data stays in browser memory while the tool runs; downloaded output is handled by your browser.</p>
        <h2>Website requests and third-party services</h2>
        <p>The website is hosted on Vercel. Like other hosting providers, Vercel may process technical request information such as IP address, requested page, browser details, and request time to deliver and secure the service. See the <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">Vercel Privacy Policy</a>.</p>
        <p>The site currently requests font files from Google Fonts. That request is made by your browser and may disclose technical connection information, such as your IP address and browser request details, to Google. It does not include your PDF file. See <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google’s Privacy Policy</a>.</p>
        <p>OCR loads its worker and English language data from jsDelivr when needed. The PDF page images are sent to the OCR worker running in your browser; the PDF contents are not uploaded to jsDelivr. See <a href="https://www.jsdelivr.com/terms" target="_blank" rel="noreferrer">jsDelivr's terms</a>.</p>
        <h2>Cookies, analytics, and advertising</h2>
        <p>Paperkit does not currently use analytics or advertising cookies, and Google AdSense ads are not installed on this site. The PDF tools do not use persistent browser storage for selected files.</p>
        <p>If advertising is introduced later, third-party vendors, including Google, may use cookies or similar technologies to serve and measure ads, including ads based on a visitor’s prior visits to this or other sites. We will update this notice and provide consent choices where required before enabling applicable advertising. Visitors can manage Google personalized-ad settings at <a href="https://adssettings.google.com/" target="_blank" rel="noreferrer">Google Ads Settings</a>; other vendors may provide their own opt-out choices.</p>
        <h2>Your choices and questions</h2>
        <p>You can choose not to use the tools or allow the optional Google Fonts request by using browser controls or blocking third-party requests; the site falls back to system fonts. Depending on the laws that apply to you, you may have rights to request access, correction, or deletion of personal information. Contact <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with privacy questions. We do not have a server-side copy of files processed only in your browser.</p>
        <h2>Changes</h2>
        <p>We may update this notice when the site’s features, hosting, or advertising change. The date at the top indicates the latest revision.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of Use",
    description: "Terms for using Paperkit’s browser-based PDF utilities.",
    content: (
      <>
        <p>Paperkit is a free browser-based PDF utility service. By using it, you agree to these terms. The service is operated under the Paperkit product name by an individual based in India; questions can be sent to <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
        <h2>Use the tools lawfully</h2>
        <p>Only process files you own or are authorized to use. Do not use the tools to forge, falsify, or misrepresent official documents, to infringe another person’s rights, or for any unlawful or deceptive purpose. You are responsible for the files you select and how you use the output.</p>
        <h2>Files and results</h2>
        <p>File processing occurs in your browser, not on a Paperkit file-processing server. Keep your own backup of important documents and review generated files before relying on them. Some conversions reduce content to plain text, compression and redaction flatten pages to images, and translation depends on browser support. The PDF/A readiness report is not a compliance certificate. Results may vary by browser, file structure, and PDF features; encrypted, damaged, unusually large, or unsupported files may not work.</p>
        <h2>No professional or guaranteed service</h2>
        <p>The tools are provided “as is” and without a guarantee that every file will process correctly or that a result will meet a particular legal, business, accessibility, or archival requirement. Paperkit is not a document-authentication, legal, or professional service. To the extent allowed by applicable law, Paperkit disclaims warranties and liability arising from use of the service.</p>
        <h2>Availability and changes</h2>
        <p>Features may change, be interrupted, or be removed. We may update these terms as the service changes. Continued use after an update means you accept the revised terms.</p>
        <h2>Contact</h2>
        <p>Questions about these terms? Email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
      </>
    ),
  },
  contact: {
    title: "Contact Paperkit",
    description: "Questions, accessibility feedback, or a tool suggestion?",
    content: (
      <>
        <p>For help with the site, privacy questions, accessibility feedback, or suggestions for new PDF tools, email:</p>
        <p className="contact-address"><a href={`mailto:${supportEmail}`}>{supportEmail}</a></p>
        <p>Please do not email sensitive documents. Paperkit does not need your PDF files to receive feedback or answer questions.</p>
      </>
    ),
  },
};

function updateMetaTag(key, content, property = false) {
  const attribute = property ? "property" : "name";
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function InfoPage({ pageKey }) {
  const page = infoPages[pageKey];
  React.useEffect(() => {
    const title = page ? `${page.title} — Paperkit` : "Page not found — Paperkit";
    const description = page?.description || "The requested Paperkit page could not be found.";
    document.title = title;
    updateMetaTag("description", description);
    updateMetaTag("robots", page ? "index,follow" : "noindex,nofollow");
    updateMetaTag("og:title", title, true);
    updateMetaTag("og:description", description, true);

    if (page) {
      const canonicalUrl = `https://paperkit-amber.vercel.app/${pageKey}`;
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
      updateMetaTag("og:url", canonicalUrl, true);
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }
  }, [page, pageKey]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Paperkit home">
          <span className="brand-mark"><Icon name="extract" size={21} /></span>
          <span>paperkit<span className="brand-period">.</span></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/#tools">All tools</a>
        </nav>
      </header>
      <main className="info-page">
        {page ? <>
          <div className="eyebrow"><span className="eyebrow-line" /> PAPERKIT</div>
          <h1>{page.title}</h1>
          <p className="info-lead">{page.description}</p>
          <p className="policy-date">Last updated: December 3, 2026</p>
          <div className="info-content">{page.content}</div>
        </> : <>
          <div className="eyebrow"><span className="eyebrow-line" /> NOT FOUND</div>
          <h1>That page isn’t here.</h1>
          <p className="info-lead">Head back to Paperkit to find a PDF tool.</p>
        </>}
        <a className="hero-cta info-back" href="/">← Back to Paperkit</a>
      </main>
      <footer className="footer">
        <a className="brand footer-brand" href="/"><span className="brand-mark"><Icon name="extract" size={19} /></span><span>paperkit<span className="brand-period">.</span></span></a>
        <nav className="footer-links" aria-label="Legal and contact links">
          <a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a>
        </nav>
        <span className="footer-copy">© {new Date().getFullYear()} Paperkit</span>
      </footer>
    </div>
  );
}

function App() {
  const pageKey = window.location.pathname.replace(/^\/+|\/+$/g, "");
  return pageKey ? <InfoPage pageKey={pageKey} /> : <HomePage />;
}

function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All tools");
  const [search, setSearch] = useState("");
  const [activeTool, setActiveTool] = useState(null);
  const [files, setFiles] = useState([]);
  const [pageInput, setPageInput] = useState("");
  const [rotation, setRotation] = useState("90");
  const [textInput, setTextInput] = useState("");
  const [startNumber, setStartNumber] = useState("1");
  const [cropMargin, setCropMargin] = useState("36");
  const [compressionScale, setCompressionScale] = useState("1.2");
  const [compressionQuality, setCompressionQuality] = useState("0.68");
  const [passwordInput, setPasswordInput] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ocrLanguage, setOcrLanguage] = useState("eng");
  const [formFields, setFormFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  const visibleTools = useMemo(() => tools.filter((tool) => {
    const matchesCategory = activeCategory === "All tools" || tool.category === activeCategory;
    const matchesSearch = `${tool.title} ${tool.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [activeCategory, search]);

  function openTool(tool) {
    setActiveTool(tool);
    setFiles([]);
    setPageInput("");
    setRotation("90");
    setTextInput("");
    setStartNumber("1");
    setCropMargin("36");
    setCompressionScale("1.2");
    setCompressionQuality("0.68");
    setPasswordInput("");
    setOwnerPassword("");
    setOcrLanguage("eng");
    setFormFields([]);
    setFormValues({});
    setStatus("");
  }

  function closeTool() {
    if (busy) return;
    setActiveTool(null);
    setFiles([]);
    setStatus("");
  }

  async function loadPdf(file) {
    const { PDFDocument } = await import("pdf-lib");
    return PDFDocument.load(await file.arrayBuffer());
  }

  React.useEffect(() => {
    let cancelled = false;
    setFormFields([]);
    setFormValues({});
    if (activeTool?.id !== "forms" || !files[0]) return () => { cancelled = true; };

    (async () => {
      const pdf = await loadPdf(files[0]);
      const fields = pdf.getForm().getFields().map((field) => {
        const name = field.getName();
        if (typeof field.setText === "function") {
          return { name, kind: "text", value: field.getText() || "", options: [] };
        }
        if (typeof field.check === "function" && typeof field.uncheck === "function") {
          return { name, kind: "checkbox", value: field.isChecked(), options: [] };
        }
        if (typeof field.select === "function" && typeof field.getOptions === "function") {
          const selected = field.getSelected?.();
          return {
            name,
            kind: "choice",
            value: Array.isArray(selected) ? selected[0] || "" : selected || "",
            options: field.getOptions(),
          };
        }
        return { name, kind: "unsupported", value: "", options: [] };
      });
      if (cancelled) return;
      setFormFields(fields);
      setFormValues(Object.fromEntries(fields.map((field) => [field.name, field.value])));
      if (!fields.length) setStatus("This PDF has no interactive form fields.");
    })().catch((error) => {
      if (!cancelled) setStatus(error instanceof Error ? error.message : "Could not read the PDF form fields.");
    });

    return () => { cancelled = true; };
  }, [activeTool?.id, files]);

  async function loadPdfJs() {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    return pdfjs;
  }

  async function renderPdfPage(pdf, number, scale) {
    const page = await pdf.getPage(number);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not create a page canvas.");
    await page.render({ canvasContext: context, viewport }).promise;
    return { page, viewport, canvas, context };
  }

  async function extractPdfPages(file) {
    const { getDocument } = await loadPdfJs();
    const pdf = await getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      pages.push(content.items
        .filter((item) => "str" in item)
        .map((item) => `${item.str}${item.hasEOL ? "\n" : " "}`)
        .join("")
        .trim());
    }
    return pages;
  }

  async function createTextPdf(groups) {
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pageWidth = 612;
    const pageHeight = 792;
    const fontSize = 10;
    const lineHeight = 14;
    const margin = 42;
    let page;
    let y;

    function nextPage() {
      page = pdf.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }

    function drawParagraph(text) {
      const safe = String(text).replace(/[^\x20-\x7E]/g, "?");
      const words = safe.split(/\s+/).filter(Boolean);
      let line = "";
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && font.widthOfTextAtSize(candidate, fontSize) > pageWidth - margin * 2) {
          if (y < margin) nextPage();
          page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.12, 0.12, 0.12) });
          y -= lineHeight;
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) {
        if (y < margin) nextPage();
        page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.12, 0.12, 0.12) });
        y -= lineHeight;
      } else {
        y -= lineHeight;
      }
    }

    for (const [groupIndex, group] of groups.entries()) {
      if (!page || groupIndex > 0) nextPage();
      for (const paragraph of group) drawParagraph(paragraph);
    }
    if (!page) nextPage();
    return pdf;
  }

  async function processTool() {
    if (activeTool?.planned) {
      setStatus("This tool is planned for a future release.");
      return;
    }
    if (!activeTool || !files.length) {
      setStatus("Choose a file to get started.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const { PDFDocument, degrees, StandardFonts, rgb } = await import("pdf-lib");
      if (activeTool.id === "compress") {
        const scale = Number(compressionScale);
        const quality = Number(compressionQuality);
        if (scale < 0.6 || scale > 2 || quality < 0.25 || quality > 0.95) {
          throw new Error("Choose a valid image scale and JPEG quality.");
        }
        const optimized = await loadPdf(files[0]);
        let bestOutput = await optimized.save({ useObjectStreams: true });
        let imageOnly = false;
        if (bestOutput.length >= files[0].size) {
          const pdfjs = await loadPdfJs();
          const source = await pdfjs.getDocument({ data: await files[0].arrayBuffer() }).promise;
          const rasterized = await PDFDocument.create();
          for (let number = 1; number <= source.numPages; number += 1) {
            setStatus(`Trying image compression on page ${number} of ${source.numPages}...`);
            const { viewport, canvas } = await renderPdfPage(source, number, scale);
            const blob = await canvasToBlob(canvas, "image/jpeg", quality);
            const image = await rasterized.embedJpg(await blob.arrayBuffer());
            const page = rasterized.addPage([viewport.width / scale, viewport.height / scale]);
            page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
            canvas.width = 0;
            canvas.height = 0;
          }
          const rasterOutput = await rasterized.save();
          if (rasterOutput.length < bestOutput.length) {
            bestOutput = rasterOutput;
            imageOnly = true;
          }
        }
        if (bestOutput.length >= files[0].size) {
          saveBlob(files[0], "compressed.pdf");
          setStatus("Done — no smaller version could be made, so the unchanged original was downloaded.");
        } else {
          saveBlob(new Blob([bestOutput], { type: "application/pdf" }), "compressed.pdf");
          const reduction = ((1 - bestOutput.length / files[0].size) * 100).toFixed(1);
          setStatus(`Done — reduced the file size by ${reduction}%. ${imageOnly ? "This output is image-only; text selection, links, forms, and vector detail are not retained." : "Selectable text and page structure are preserved."}`);
        }
      } else if (activeTool.id === "ocr") {
        const language = ocrLanguage.trim();
        if (!/^[a-z]{3}$/.test(language)) throw new Error("Enter a three-letter Tesseract language code, such as eng.");
        const pdfjs = await loadPdfJs();
        const source = await pdfjs.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const searchable = await PDFDocument.create();
        const font = await searchable.embedFont(StandardFonts.Helvetica);
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker(language, 1, {
          logger: ({ status: workerStatus, progress }) => {
            if (workerStatus) setStatus(`${workerStatus}${Number.isFinite(progress) ? ` — ${Math.round(progress * 100)}%` : ""}`);
          },
        });
        const extracted = [];
        try {
          for (let number = 1; number <= source.numPages; number += 1) {
            setStatus(`Recognizing page ${number} of ${source.numPages}...`);
            const { viewport, canvas } = await renderPdfPage(source, number, 2);
            const result = await worker.recognize(canvas, {}, { blocks: true });
            const outputPage = searchable.addPage([viewport.width / 2, viewport.height / 2]);
            const image = await searchable.embedJpg(await canvasToBlob(canvas, "image/jpeg", 0.88).then((blob) => blob.arrayBuffer()));
            outputPage.drawImage(image, { x: 0, y: 0, width: outputPage.getWidth(), height: outputPage.getHeight() });
            const lines = result.data.blocks?.flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines)) || [];
            for (const line of lines) {
              const text = line.text.trim();
              if (!text) continue;
              extracted.push(text);
              outputPage.drawText(text.replace(/[^\x20-\x7E]/g, "?"), {
                x: Math.max(0, line.bbox.x0 / 2),
                y: Math.max(0, outputPage.getHeight() - line.bbox.y1 / 2),
                size: Math.max(4, Math.min(24, (line.bbox.y1 - line.bbox.y0) / 2)),
                font,
                opacity: 0,
              });
            }
            canvas.width = 0;
            canvas.height = 0;
          }
        } finally {
          await worker.terminate();
        }
        if (!extracted.length) throw new Error("OCR found no readable text. Try a clearer scan or another language.");
        saveBlob(new Blob([await searchable.save()], { type: "application/pdf" }), "searchable.pdf");
        saveBlob(new Blob([extracted.join("\n\n")], { type: "text/plain;charset=utf-8" }), "ocr-text.txt");
        setStatus(`Done — recognized text on ${source.numPages} pages and created a searchable PDF plus a text file. OCR accuracy depends on scan quality.`);
      } else if (["protect", "unlock"].includes(activeTool.id)) {
        if (activeTool.id === "protect") {
          if (passwordInput.length < 8 || ownerPassword.length < 8) throw new Error("Both PDF passwords must contain at least 8 characters.");
          if (passwordInput === ownerPassword) throw new Error("Choose different open and owner passwords.");
        } else if (!passwordInput) {
          throw new Error("Enter the PDF password first.");
        }
        const { createQpdfRunner } = await import("qpdf-run");
        const runner = await createQpdfRunner({
          workerUrl: new URL("qpdf-run/worker", import.meta.url),
          qpdfJsUrl: new URL("qpdf-run/qpdf.js", import.meta.url),
          wasmUrl: new URL("qpdf-run/qpdf.wasm", import.meta.url),
          timeoutMs: 120000,
        });
        try {
          const inputName = "paperkit-input.pdf";
          const outputName = activeTool.id === "protect" ? "protected.pdf" : "unlocked.pdf";
          const args = activeTool.id === "protect"
            ? ["--encrypt", passwordInput, ownerPassword, "256", "--", inputName, outputName]
            : [`--password=${passwordInput}`, "--decrypt", "--", inputName, outputName];
          const output = await runner.runOne({
            input: new Uint8Array(await files[0].arrayBuffer()),
            inputName,
            outputName,
            args,
          });
          saveBlob(new Blob([output], { type: "application/pdf" }), outputName);
          setStatus(activeTool.id === "protect"
            ? "Done — encrypted the PDF with 256-bit protection. Keep both passwords safe; they cannot be recovered here."
            : "Done — removed the password from the authorized PDF.");
        } finally {
          await runner.destroy();
        }
      } else if (["word-to-pdf", "powerpoint-to-pdf", "excel-to-pdf"].includes(activeTool.id)) {
        const type = activeTool.id === "word-to-pdf" ? "word" : activeTool.id === "powerpoint-to-pdf" ? "powerpoint" : "excel";
        const groups = await extractOfficeContent(files[0], type);
        const output = await createTextPdf(groups);
        saveBlob(new Blob([await output.save()], { type: "application/pdf" }), "converted.pdf");
        setStatus(`Done — converted readable ${type === "word" ? "DOCX" : type === "powerpoint" ? "PPTX slide" : "XLSX sheet"} text to a simple PDF. Original formatting, images, and charts are not preserved.`);
      } else if (activeTool.id === "html-to-pdf") {
        const document = new DOMParser().parseFromString(await files[0].text(), "text/html");
        document.querySelectorAll("script,style,noscript,iframe,object,embed").forEach((node) => node.remove());
        const text = (document.body?.innerText || document.body?.textContent || "").trim();
        if (!text) throw new Error("No readable page text was found in the HTML file.");
        const output = await createTextPdf([text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)]);
        saveBlob(new Blob([await output.save()], { type: "application/pdf" }), "converted.pdf");
        setStatus("Done — created a text-only PDF. The HTML file's layout, styling, and images are not preserved; scripts were not run.");
      } else if (activeTool.id === "pdf-to-word") {
        const pages = await extractPdfPages(files[0]);
        const paragraphs = pages.flatMap((text, index) => [`Page ${index + 1}`, ...text.split(/\r?\n/).filter(Boolean)]);
        if (!paragraphs.some((text) => !/^Page \d+$/.test(text))) throw new Error("No selectable text was found. Scanned PDFs need OCR first.");
        saveBlob(createDocxBlob(paragraphs), "converted.docx");
        setStatus(`Done — exported selectable text from ${pages.length} pages to an editable Word document. Page layout is not preserved.`);
      } else if (activeTool.id === "pdf-to-powerpoint") {
        const pages = await extractPdfPages(files[0]);
        if (!pages.some((text) => text.trim())) throw new Error("No selectable text was found. Scanned PDFs need OCR first.");
        saveBlob(createPptxBlob(pages), "converted.pptx");
        setStatus(`Done — created ${pages.length} editable text slides. Original page design, images, and layout are not preserved.`);
      } else if (activeTool.id === "pdf-to-excel") {
        const pages = await extractPdfPages(files[0]);
        const rows = [["Page", "Text line"]];
        pages.forEach((text, pageIndex) => {
          text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
            .forEach((line) => rows.push([String(pageIndex + 1), line]));
        });
        if (rows.length === 1) throw new Error("No selectable text was found. Scanned PDFs need OCR first.");
        saveBlob(createXlsxBlob(rows), "converted.xlsx");
        setStatus(`Done — exported ${rows.length - 1} text lines to a spreadsheet. Table structure is not inferred.`);
      } else if (activeTool.id === "pdf-to-pdfa") {
        const pdf = await loadPdf(files[0]);
        const pdfjs = await loadPdfJs();
        const document = await pdfjs.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const { info, metadata } = await document.getMetadata();
        const part = metadata?.get?.("pdfaid:part");
        const conformance = metadata?.get?.("pdfaid:conformance");
        const report = [
          "PDF/A readiness report",
          `File: ${files[0].name}`,
          `Pages: ${pdf.getPageCount()}`,
          `PDF version: ${info.PDFFormatVersion || "not reported"}`,
          `Title metadata: ${pdf.getTitle() || "missing"}`,
          `Author metadata: ${pdf.getAuthor() || "missing"}`,
          `PDF/A part declared: ${part || "no"}`,
          `PDF/A conformance declared: ${conformance || "no"}`,
          "",
          "This basic check does not inspect all fonts, color profiles, annotations, or embedded files and cannot certify PDF/A conformance.",
        ];
        saveBlob(new Blob([report.join("\n")], { type: "text/plain;charset=utf-8" }), "pdfa-readiness.txt");
        setStatus("Done — downloaded a basic metadata report. This is not a PDF/A conversion or compliance certificate.");
      } else if (activeTool.id === "forms") {
        if (!formFields.length) throw new Error("No supported interactive form fields were found in this PDF.");
        const pdf = await loadPdf(files[0]);
        const form = pdf.getForm();
        for (const field of form.getFields()) {
          const value = formValues[field.getName()];
          if (typeof field.setText === "function") field.setText(String(value ?? ""));
          else if (typeof field.check === "function" && typeof field.uncheck === "function") {
            if (value) field.check();
            else field.uncheck();
          } else if (typeof field.select === "function" && value) field.select(String(value));
        }
        form.updateFieldAppearances();
        saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "filled-form.pdf");
        setStatus("Done — saved the supported form field values. Review the PDF; unsupported field types were left unchanged.");
      } else if (activeTool.id === "redact") {
        const needle = textInput.trim().toLowerCase();
        if (!needle) throw new Error("Enter the exact selectable text to redact.");
        const pdfjs = await loadPdfJs();
        const source = await pdfjs.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const pageCount = source.numPages;
        const targets = pageInput.trim() ? new Set(parsePages(pageInput, pageCount)) : new Set(Array.from({ length: pageCount }, (_, index) => index));
        const redacted = await PDFDocument.create();
        let matches = 0;
        for (let number = 1; number <= pageCount; number += 1) {
          setStatus(`Redacting page ${number} of ${pageCount}...`);
          const { page: sourcePage, viewport, canvas, context } = await renderPdfPage(source, number, 2);
          if (targets.has(number - 1)) {
            const content = await sourcePage.getTextContent();
            for (const item of content.items) {
              if (!("str" in item) || !item.str.toLowerCase().includes(needle)) continue;
              const transform = pdfjs.Util.transform(viewport.transform, item.transform);
              const height = Math.max(10, Math.hypot(transform[2], transform[3]));
              const padding = Math.max(2, height * 0.12);
              const left = Math.max(0, transform[4] - padding);
              const top = Math.max(0, transform[5] - height - padding);
              const textWidth = Number.isFinite(item.width) ? item.width * viewport.scale : height;
              const width = Math.max(1, Math.min(canvas.width - left, Math.max(height, textWidth) + padding * 2));
              const rectHeight = Math.max(1, Math.min(canvas.height - top, height + padding * 2));
              context.fillStyle = "#000";
              context.fillRect(left, top, width, rectHeight);
              matches += 1;
            }
          }
          const blob = await canvasToBlob(canvas, "image/png");
          const image = await redacted.embedPng(await blob.arrayBuffer());
          const scale = viewport.scale;
          const page = redacted.addPage([viewport.width / scale, viewport.height / scale]);
          page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
          canvas.width = 0;
          canvas.height = 0;
        }
        if (!matches) throw new Error("No matching selectable text was found on the chosen pages. Use OCR first for scanned text.");
        saveBlob(new Blob([await redacted.save()], { type: "application/pdf" }), "redacted.pdf");
        setStatus(`Done — blacked out ${matches} matching text item${matches === 1 ? "" : "s"} and flattened all pages. Review every page carefully; text inside images is not detected.`);
      } else if (activeTool.id === "merge") {
        if (files.length < 2) throw new Error("Choose at least two PDF files to merge.");
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await loadPdf(file);
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        saveBlob(new Blob([await merged.save()], { type: "application/pdf" }), "merged.pdf");
        setStatus(`Done — merged ${files.length} files into one PDF.`);
      } else if (["jpg-to-pdf", "scan-to-pdf"].includes(activeTool.id)) {
        const pdf = await PDFDocument.create();
        for (const file of files) {
          const bytes = await file.arrayBuffer();
          const image = file.type === "image/png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "images.pdf");
        setStatus(`Done — converted ${files.length} images into one PDF.`);
      } else if (activeTool.id === "pdf-to-jpg") {
        const { getDocument } = await loadPdfJs();
        const pdf = await getDocument({ data: await files[0].arrayBuffer() }).promise;
        for (let number = 1; number <= pdf.numPages; number += 1) {
          const page = await pdf.getPage(number);
          const viewport = page.getViewport({ scale: 1.8 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
          if (!blob) throw new Error(`Could not export page ${number} as an image.`);
          saveBlob(blob, `page-${number}.jpg`);
        }
        setStatus(`Done — exported ${pdf.numPages} pages as JPG images.`);
      } else if (["pdf-to-text", "pdf-to-markdown"].includes(activeTool.id)) {
        const pages = await extractPdfPages(files[0]);
        const output = pages.map((text, index) => `## Page ${index + 1}\n\n${text}`).join("\n\n");
        const markdown = activeTool.id === "pdf-to-markdown";
        const extension = markdown ? "md" : "txt";
        saveBlob(new Blob([output], { type: markdown ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" }), `extracted-text.${extension}`);
        setStatus(`Done — extracted selectable text from ${pages.length} pages. Scanned pages without selectable text may be empty.`);
      } else if (activeTool.id === "compare") {
        if (files.length !== 2) throw new Error("Choose exactly two PDF files to compare.");
        const [left, right] = await Promise.all(files.map(extractPdfPages));
        const totalPages = Math.max(left.length, right.length);
        const lines = [`PDF comparison`, `${files[0].name}: ${left.length} pages`, `${files[1].name}: ${right.length} pages`, ""];
        let changedPages = 0;
        for (let index = 0; index < totalPages; index += 1) {
          const same = left[index]?.replace(/\s+/g, " ") === right[index]?.replace(/\s+/g, " ");
          if (!same) changedPages += 1;
          lines.push(`Page ${index + 1}: ${same ? "same selectable text" : "different or missing"}`);
        }
        saveBlob(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), "pdf-comparison.txt");
        setStatus(`Done — compared ${totalPages} pages; ${changedPages} page${changedPages === 1 ? "" : "s"} differ or are missing. This compares selectable text, not visual layout.`);
      } else if (activeTool.id === "details") {
        const pdf = await loadPdf(files[0]);
        const details = [
          `File: ${files[0].name}`,
          `Pages: ${pdf.getPageCount()}`,
          `Title: ${pdf.getTitle() || "—"}`,
          `Author: ${pdf.getAuthor() || "—"}`,
          `Subject: ${pdf.getSubject() || "—"}`,
          `Keywords: ${pdf.getKeywords()?.join(", ") || "—"}`,
          `File size: ${(files[0].size / 1024).toFixed(1)} KB`,
        ].join("\n");
        setStatus(details);
      } else {
        if (activeTool.id === "sign") {
          if (files.length !== 2) throw new Error("Choose one PDF and one PNG or JPG signature image.");
          const pdfFile = files.find((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
          const signatureFile = files.find((file) => file.type.startsWith("image/"));
          if (!pdfFile || !signatureFile) throw new Error("Choose one PDF and one PNG or JPG signature image.");
          const pdf = await loadPdf(pdfFile);
          const bytes = await signatureFile.arrayBuffer();
          const signature = signatureFile.type === "image/png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const targets = pageInput.trim()
            ? parsePages(pageInput, pdf.getPageCount())
            : [pdf.getPageCount() - 1];
          for (const index of targets) {
            const page = pdf.getPage(index);
            const { width } = page.getSize();
            const signatureWidth = Math.min(150, width * 0.3);
            const signatureHeight = signature.height * (signatureWidth / signature.width);
            page.drawImage(signature, {
              x: width - signatureWidth - 36,
              y: 36,
              width: signatureWidth,
              height: signatureHeight,
            });
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "signed.pdf");
          setStatus(`Done — placed the signature image on ${targets.length} page${targets.length === 1 ? "" : "s"}. This is not a certificate-based digital signature.`);
          return;
        }
        const pdf = await loadPdf(files[0]);
        const count = pdf.getPageCount();
        if (activeTool.id === "repair") {
          const bytes = await pdf.save({ useObjectStreams: true });
          saveBlob(new Blob([bytes], { type: "application/pdf" }), "repaired.pdf");
          setStatus("Done — resaved the readable PDF. Severely damaged files may still need a dedicated repair tool.");
        } else if (activeTool.id === "crop") {
          const margin = Number(cropMargin);
          if (!Number.isFinite(margin) || margin < 0) throw new Error("Enter a non-negative crop margin in points.");
          const pages = pdf.getPages();
          if (pages.some((page) => margin * 2 >= page.getWidth() || margin * 2 >= page.getHeight())) {
            throw new Error("The crop margin is too large for at least one page.");
          }
          for (const page of pages) {
            const { width, height } = page.getSize();
            page.setCropBox(margin, margin, width - margin * 2, height - margin * 2);
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "cropped.pdf");
          setStatus(`Done — cropped ${pages.length} pages using ${margin} pt margins.`);
        } else if (activeTool.id === "edit") {
          const text = textInput.trim();
          if (!text) throw new Error("Enter the text to add to the PDF.");
          const targets = pageInput.trim() ? parsePages(pageInput, count) : pdf.getPageIndices();
          const font = await pdf.embedFont(StandardFonts.Helvetica);
          for (const index of targets) {
            pdf.getPage(index).drawText(text, {
              x: 40,
              y: 40,
              size: 12,
              font,
              color: rgb(0.1, 0.1, 0.1),
            });
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "edited.pdf");
          setStatus(`Done — added text to ${targets.length} page${targets.length === 1 ? "" : "s"}.`);
        } else if (activeTool.id === "watermark") {
          const text = textInput.trim();
          if (!text) throw new Error("Enter the watermark text first.");
          const font = await pdf.embedFont(StandardFonts.Helvetica);
          for (const page of pdf.getPages()) {
            const { width, height } = page.getSize();
            const fontSize = Math.min(64, (width * 0.72) / font.widthOfTextAtSize(text, 1));
            const textWidth = font.widthOfTextAtSize(text, fontSize);
            page.drawText(text, {
              x: (width - textWidth) / 2,
              y: height / 2,
              size: fontSize,
              font,
              color: rgb(0.4, 0.4, 0.4),
              opacity: 0.24,
              rotate: degrees(35),
            });
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "watermarked.pdf");
          setStatus(`Done — added a watermark to ${count} pages.`);
        } else if (activeTool.id === "page-numbers") {
          const firstNumber = Number(startNumber);
          if (!Number.isInteger(firstNumber) || firstNumber < 1 || firstNumber > 999999) {
            throw new Error("Enter a starting page number between 1 and 999999.");
          }
          const font = await pdf.embedFont(StandardFonts.Helvetica);
          for (const [index, page] of pdf.getPages().entries()) {
            const label = String(firstNumber + index);
            const { width } = page.getSize();
            const fontSize = 11;
            const textWidth = font.widthOfTextAtSize(label, fontSize);
            page.drawText(label, {
              x: (width - textWidth) / 2,
              y: Math.max(2, Math.min(18, page.getHeight() - fontSize - 2)),
              size: fontSize,
              font,
              color: rgb(0.35, 0.35, 0.35),
            });
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "numbered.pdf");
          setStatus(`Done — added page numbers to ${count} pages.`);
        } else if (activeTool.id === "split") {
          const ranges = pageInput.split(";").map((range) => range.trim());
          if (!pageInput.trim() || ranges.some((range) => !range)) {
            throw new Error("Enter ranges separated by semicolons, for example 1-3; 4-6.");
          }
          for (let index = 0; index < ranges.length; index += 1) {
            const part = await PDFDocument.create();
            const pages = await part.copyPages(pdf, parsePages(ranges[index], count));
            pages.forEach((page) => part.addPage(page));
            saveBlob(new Blob([await part.save()], { type: "application/pdf" }), `part-${index + 1}.pdf`);
          }
          setStatus(`Done — created ${ranges.length} PDF part${ranges.length === 1 ? "" : "s"}.`);
        } else if (activeTool.id === "extract") {
          const extracted = await PDFDocument.create();
          const pages = await extracted.copyPages(pdf, parsePages(pageInput, count));
          pages.forEach((page) => extracted.addPage(page));
          saveBlob(new Blob([await extracted.save()], { type: "application/pdf" }), "extracted-pages.pdf");
          setStatus(`Done — extracted ${pages.length} page${pages.length === 1 ? "" : "s"}.`);
        } else if (activeTool.id === "delete") {
          const removed = new Set(parsePages(pageInput, count));
          if (removed.size === count) throw new Error("You can’t delete every page in a PDF.");
          const result = await PDFDocument.create();
          const keep = pdf.getPageIndices().filter((index) => !removed.has(index));
          const pages = await result.copyPages(pdf, keep);
          pages.forEach((page) => result.addPage(page));
          saveBlob(new Blob([await result.save()], { type: "application/pdf" }), "pages-removed.pdf");
          setStatus(`Done — removed ${removed.size} page${removed.size === 1 ? "" : "s"}.`);
        } else if (activeTool.id === "rotate") {
          const targets = pageInput.trim() ? new Set(parsePages(pageInput, count)) : new Set(pdf.getPageIndices());
          const turn = Number(rotation);
          for (const index of targets) {
            const page = pdf.getPage(index);
            page.setRotation(degrees((page.getRotation().angle + turn) % 360));
          }
          saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "rotated.pdf");
          setStatus(`Done — rotated ${targets.size} page${targets.size === 1 ? "" : "s"}.`);
        } else if (activeTool.id === "reorder") {
          const sequence = parsePages(pageInput, count);
          if (sequence.length !== count || new Set(sequence).size !== count) {
            throw new Error(`Include every page exactly once (1 to ${count}), in the order you want.`);
          }
          const reordered = await PDFDocument.create();
          const pages = await reordered.copyPages(pdf, sequence);
          pages.forEach((page) => reordered.addPage(page));
          saveBlob(new Blob([await reordered.save()], { type: "application/pdf" }), "reordered.pdf");
          setStatus("Done — reordered your PDF pages.");
        }
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong while processing this file.");
    } finally {
      setBusy(false);
    }
  }

  const needsPageInput = activeTool && ["split", "extract", "delete", "reorder", "sign", "edit", "redact"].includes(activeTool.id);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Paperkit home">
          <span className="brand-mark"><Icon name="extract" size={21} /></span>
          <span>paperkit<span className="brand-period">.</span></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a href="#tools">All tools</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="privacy-pill"><span className="privacy-dot" /> Files stay on your device</div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR EVERYDAY PDF TOOLKIT</div>
            <h1>Make PDFs<br /><span>work for you.</span></h1>
            <p>Everything you need to get more done with your PDFs. Simple, secure, and completely free.</p>
            <a className="hero-cta" href="#tools">Explore all tools <span aria-hidden="true">↓</span></a>
            <div className="hero-proof"><span className="proof-check">✓</span> No sign-up <i /> Free forever <i /> Private by design</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-spark spark-one">✳</div>
            <div className="art-spark spark-two">✦</div>
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-card card-back"><span /><span /><span /></div>
            <div className="art-card card-front">
              <div className="art-file-icon"><Icon name="extract" size={28} /></div>
              <div className="art-title">Your next big idea</div>
              <div className="art-line wide" /><div className="art-line" />
              <div className="art-chart"><i /><i /><i /><i /><i /><i /><i /><i /></div>
              <div className="art-line wide" /><div className="art-line short" />
            </div>
            <div className="art-badge badge-merge"><Icon name="merge" size={18} /><span>Merge</span></div>
            <div className="art-badge badge-spark">✦ &nbsp; Made simple</div>
          </div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE TOOLBOX</div>
              <h2>One little toolkit.<br /><span>A lot less PDF stress.</span></h2>
            </div>
            <div className="tool-count"><strong>{tools.length}</strong><span>tools listed<br />{tools.filter((tool) => !tool.planned).length} available · {tools.filter((tool) => tool.planned).length} planned</span></div>
          </div>
          <div className="tool-controls">
            <div className="category-tabs" role="tablist" aria-label="Filter tools">
              {categories.map((category) => <button key={category} className={activeCategory === category ? "category-tab active" : "category-tab"} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}>{category}</button>)}
            </div>
            <label className="search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a tool..." aria-label="Find a tool" />
              <kbd>/</kbd>
            </label>
          </div>
          <div className="tool-grid">
            {visibleTools.map((tool, index) => (
              <button className={`tool-card${tool.planned ? " planned-tool" : ""}`} key={tool.id} onClick={() => openTool(tool)} disabled={tool.planned} aria-disabled={tool.planned || undefined} style={{ "--card-delay": `${index * 20}ms` }}>
                <span className={`tool-icon ${tool.color}`}><Icon name={tool.icon} /></span>
                <span className="tool-card-title">{tool.title}{tool.planned ? <span className="planned-label">Planned</span> : <span className="card-arrow">↗</span>}</span>
                <span className="tool-card-description">{tool.description}</span>
              </button>
            ))}
            {!visibleTools.length && <div className="empty-search">No tools match “{search}”. Try another search.</div>}
          </div>
          <div className="tool-note"><span className="note-star">✳</span> Processing stays in your browser. Review each tool's limits before using its output. Have a request? <a href="/contact">Tell us <span>↗</span></a></div>
        </section>

        <section className="learn-section">
          <div className="eyebrow"><span className="eyebrow-line" /> A FEW HELPFUL NOTES</div>
          <h2>Get a better result<br /><span>from your PDF.</span></h2>
          <div className="guide-grid">
            <article><span>01</span><h3>Choose the right pages</h3><p>For page tools, enter single pages separated by commas or ranges with a hyphen, such as <code>1-3, 6</code>. Reordering needs every page exactly once.</p></article>
            <article><span>02</span><h3>Know what conversion does</h3><p>JPG to PDF accepts PNG and JPG. PDF to text extracts selectable text; it does not recognize words in a scanned image. Scanned pages need OCR software.</p></article>
            <article><span>03</span><h3>Check the output</h3><p>Open the result before sharing or relying on it. Some PDFs use encryption, unusual fonts, forms, or structures that browser tools cannot preserve perfectly.</p></article>
          </div>
          <div className="faq-block">
            <h3>Common questions</h3>
            <details><summary>Are my PDF files uploaded?</summary><p>No. File processing runs locally in your browser. The hosting provider receives normal requests for the website, but the selected PDF bytes are not sent to Paperkit for processing.</p></details>
            <details><summary>Why does my browser ask about multiple downloads?</summary><p>Split PDF and PDF to images can create several output files. Your browser may ask you to allow multiple downloads from this site.</p></details>
            <details><summary>Can I use the tools to create official documents?</summary><p>Use them only with files and content you are authorized to change. Do not use Paperkit to forge or falsify IDs, certificates, or other official documents.</p></details>
          </div>
        </section>

        <section className="privacy-section" id="how-it-works">
          <div className="privacy-symbol"><span>✦</span></div>
          <div className="privacy-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR FILES, YOUR BUSINESS</div>
            <h2>Private by nature.<br /><span>Not just by policy.</span></h2>
            <p>Your files are processed right in your browser. They aren’t uploaded to a server, and we never see or store them.</p>
          </div>
          <div className="privacy-points">
            <div><span className="point-check">✓</span><span><strong>Runs on your device</strong><small>Processing happens locally in your browser.</small></span></div>
            <div><span className="point-check">✓</span><span><strong>No account needed</strong><small>Open a tool and get straight to work.</small></span></div>
            <div><span className="point-check">✓</span><span><strong>Free to use</strong><small>No subscriptions, surprises, or watermarks.</small></span></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><Icon name="extract" size={19} /></span><span>paperkit<span className="brand-period">.</span></span></a>
        <span>Small tools for getting big things done.</span>
        <nav className="footer-links" aria-label="Legal and contact links">
          <a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a>
        </nav>
        <span className="footer-copy">© {new Date().getFullYear()} Paperkit</span>
      </footer>

      {activeTool && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeTool(); }}>
        <section className="tool-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" onClick={closeTool} aria-label="Close dialog" disabled={busy}>×</button>
          <span className={`tool-icon modal-icon ${activeTool.color}`}><Icon name={activeTool.icon} /></span>
          <div className="modal-kicker">{activeTool.category} TOOL</div>
          <h2 id="modal-title">{activeTool.title}</h2>
          <p className="modal-description">{activeTool.description} Your files stay on your device.</p>
          <button className={`file-picker ${files.length ? "has-files" : ""}`} onClick={() => fileInput.current?.click()} disabled={busy}>
            <span className="upload-symbol">↑</span>
            <span><strong>{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} selected` : `Choose ${activeTool.id === "sign" ? "PDF and signature image" : activeTool.multiple ? "files" : "file"}`}</strong><small>{files.length ? files.map((file) => file.name).join(", ") : ["jpg-to-pdf", "scan-to-pdf"].includes(activeTool.id) ? "PNG or JPG images" : activeTool.id === "sign" ? "One PDF and one PNG or JPG image" : activeTool.id === "compare" ? "Choose two PDF files" : activeTool.id === "word-to-pdf" ? "DOCX file; text-only conversion" : activeTool.id === "powerpoint-to-pdf" ? "PPTX file; slide text only" : activeTool.id === "excel-to-pdf" ? "XLSX file; cell text only" : activeTool.id === "html-to-pdf" ? "HTML file; scripts are not run" : "PDF file"}</small></span>
            <span className="browse-button">Browse</span>
          </button>
          <input ref={fileInput} className="visually-hidden" type="file" accept={activeTool.accept} multiple={Boolean(activeTool.multiple)} capture={activeTool.id === "scan-to-pdf" ? "environment" : undefined} onChange={(event) => { setFiles(Array.from(event.target.files || [])); setStatus(""); }} />
          {needsPageInput && <label className="field-label">{activeTool.id === "reorder" ? "New page order" : activeTool.id === "split" ? "Page ranges for each part" : activeTool.id === "edit" ? "Pages to edit" : activeTool.id === "sign" ? "Pages to sign" : activeTool.id === "redact" ? "Pages to redact" : "Page numbers or ranges"}
            <input className="page-input" value={pageInput} onChange={(event) => setPageInput(event.target.value)} placeholder={activeTool.id === "reorder" ? "Example: 3, 1, 2" : activeTool.id === "split" ? "Example: 1-3; 4-6" : "Example: 1-3, 5"} />
            <small>{activeTool.id === "split" ? "Separate each output range with a semicolon." : activeTool.id === "reorder" ? "Include each page once. The sequence also determines the new order." : activeTool.id === "sign" ? "Defaults to the last page. Use commas and hyphens to select pages." : activeTool.id === "redact" ? "Optional: leave blank to search every page." : "Use commas for individual pages and hyphens for ranges."}</small>
          </label>}
          {activeTool.id === "rotate" && <div className="rotation-options"><span>Rotate by</span>{["90", "180", "270"].map((angle) => <button key={angle} className={rotation === angle ? "angle-button selected" : "angle-button"} onClick={() => setRotation(angle)}>{angle}°</button>)}</div>}
          {activeTool.id === "rotate" && <label className="field-label rotate-pages-label">Pages <input className="page-input" value={pageInput} onChange={(event) => setPageInput(event.target.value)} placeholder="Leave blank to rotate all pages" /><small>Optional: choose pages using ranges, e.g. 1-3, 5.</small></label>}
          {["watermark", "edit"].includes(activeTool.id) && <label className="field-label">{activeTool.id === "watermark" ? "Watermark text" : "Text to add"}
            <input className="page-input" value={textInput} onChange={(event) => setTextInput(event.target.value)} maxLength={activeTool.id === "watermark" ? 80 : 500} placeholder={activeTool.id === "watermark" ? "Example: CONFIDENTIAL" : "Enter text to place on the page"} />
            <small>{activeTool.id === "watermark" ? "Added diagonally across each page." : "Placed near the bottom-left of each selected page."}</small>
          </label>}
          {activeTool.id === "page-numbers" && <label className="field-label">Start numbering at
            <input className="page-input" type="number" min="1" max="999999" value={startNumber} onChange={(event) => setStartNumber(event.target.value)} />
            <small>Numbers are centered along the bottom of each page.</small>
          </label>}
          {activeTool.id === "crop" && <label className="field-label">Crop margin (points)
            <input className="page-input" type="number" min="0" step="1" value={cropMargin} onChange={(event) => setCropMargin(event.target.value)} />
            <small>Applies equal visible crop margins. Cropped-out content remains in the PDF; this is not redaction.</small>
          </label>}
          {activeTool.id === "compress" && <div className="tool-options">
            <label className="field-label">Image scale
              <select className="page-input" value={compressionScale} onChange={(event) => setCompressionScale(event.target.value)}><option value="0.8">Smaller (0.8×)</option><option value="1.2">Balanced (1.2×)</option><option value="1.8">Higher detail (1.8×)</option></select>
            </label>
            <label className="field-label">JPEG quality
              <select className="page-input" value={compressionQuality} onChange={(event) => setCompressionQuality(event.target.value)}><option value="0.45">Smaller file</option><option value="0.68">Balanced</option><option value="0.88">Higher quality</option></select>
            </label>
            <p className="tool-hint">The tool first tries to preserve text and structure. An image-only fallback is used only when it produces a smaller file; otherwise the original is returned.</p>
          </div>}
          {activeTool.id === "ocr" && <label className="field-label">OCR language code
            <input className="page-input" value={ocrLanguage} onChange={(event) => setOcrLanguage(event.target.value)} maxLength={3} />
            <small>Enter a Tesseract code such as eng. The first run downloads the open-source OCR worker and language model from jsDelivr; PDF pages remain in this browser.</small>
          </label>}
          {activeTool.id === "protect" && <>
            <label className="field-label">Open password
              <input className="page-input" type="password" autoComplete="new-password" value={passwordInput} onChange={(event) => setPasswordInput(event.target.value)} />
              <small>At least 8 characters. Needed to open the protected PDF.</small>
            </label>
            <label className="field-label">Owner password
              <input className="page-input" type="password" autoComplete="new-password" value={ownerPassword} onChange={(event) => setOwnerPassword(event.target.value)} />
              <small>Use a different password to control PDF permissions. Paperkit does not store either password.</small>
            </label>
          </>}
          {activeTool.id === "unlock" && <label className="field-label">PDF password
            <input className="page-input" type="password" autoComplete="current-password" value={passwordInput} onChange={(event) => setPasswordInput(event.target.value)} />
            <small>Only remove protection from files you own or are authorized to modify.</small>
          </label>}
          {activeTool.id === "redact" && <label className="field-label">Exact text to redact
            <input className="page-input" value={textInput} onChange={(event) => setTextInput(event.target.value)} maxLength={300} />
            <small>Matching text items are covered with black and pages are flattened. Review the result; text inside images is not detected.</small>
          </label>}
          {activeTool.id === "forms" && files.length > 0 && <div className="form-fields">
            <p className="field-label">Interactive form fields</p>
            {!formFields.length && !status && <small>Reading form fields...</small>}
            {formFields.map((field) => <label className="field-label" key={field.name}>{field.name}
              {field.kind === "text" && <input className="page-input" value={formValues[field.name] ?? ""} onChange={(event) => setFormValues((values) => ({ ...values, [field.name]: event.target.value }))} />}
              {field.kind === "checkbox" && <input type="checkbox" checked={Boolean(formValues[field.name])} onChange={(event) => setFormValues((values) => ({ ...values, [field.name]: event.target.checked }))} />}
              {field.kind === "choice" && <select className="page-input" value={formValues[field.name] ?? ""} onChange={(event) => setFormValues((values) => ({ ...values, [field.name]: event.target.value }))}>
                <option value="">Choose an option</option>{field.options.map((option) => <option value={option} key={option}>{option}</option>)}
              </select>}
              {field.kind === "unsupported" && <small>This field type is not supported and will remain unchanged.</small>}
            </label>)}
          </div>}
          {activeTool.id === "scan-to-pdf" && <p className="tool-hint">Choose existing images or capture pages on a supported mobile device. This creates a PDF but does not deskew pages or run OCR.</p>}
          {activeTool.id === "pdf-to-pdfa" && <p className="tool-hint">This produces a basic metadata report only. PDF/A conversion and conformance validation are not provided, so do not use the report as archival certification.</p>}
          {["word-to-pdf", "powerpoint-to-pdf", "excel-to-pdf", "pdf-to-word", "pdf-to-powerpoint", "pdf-to-excel"].includes(activeTool.id) && <p className="tool-hint">This free local conversion extracts selectable text only. It does not preserve original formatting, images, charts, or table structure.</p>}
          <button className="process-button" onClick={processTool} disabled={busy}>{busy ? <><span className="spinner" /> Working on it...</> : <> {activeTool.id === "details" ? "Show PDF details" : "Run this tool"} <span>→</span></>}</button>
          {status && <div className={status.startsWith("Done") ? "status-message success" : "status-message"} role="status">{status}</div>}
          <div className="modal-security"><span>⌑</span> Processed securely in your browser. Nothing is uploaded.</div>
        </section>
      </div>}
    </div>
  );
}

export default App;
