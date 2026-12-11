import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Bold, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Clock, Copy, Download, Heart, Italic, List, ListOrdered, MapPin, MessageCircle, NotebookPen, Pencil, Play, Radio, Redo2, RefreshCw, Search, Trash2, Underline, Undo2, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortalSelect } from "@/components/inputs/portal-select";
import { toast } from "@/hooks/use-toast";
import { exportNotesDocx, exportNotesPdf, noteFileSlug } from "@/lib/notes-export";
import { getSummitStatus } from "@/components/motion/countdown";
import { useLiveBroadcast, youtubeChannelLiveUrl, youtubeLiveStreamEmbed } from "@/lib/youtube-live";
import { site, summit, whatsappChannelUrl, youtubeChannelId, youtubeChannelUrl, youtubePlaylistEmbed } from "@/lib/site";

type LiveTab = "notes" | "bible" | "past" | "schedule";

/* ------------------------------ Sermon notes ------------------------------ */

interface Note {
  id: string;
  title: string;
  ref: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

const NOTES_KEY = "bcc-live-notes-v2";
const LEGACY_KEY = "bcc-live-notes";

function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Note[];
      if (Array.isArray(parsed)) return parsed;
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const arr = JSON.parse(legacy) as string[];
      if (Array.isArray(arr)) {
        return arr.map((body, i) => ({
          id: `legacy-${Date.now()}-${i}`,
          title: "",
          ref: "",
          body,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }));
      }
    }
  } catch {
    /* private mode — notes just won't persist */
  }
  return [];
}

function persistNotes(notes: Note[]) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    /* ignore */
  }
}

/* Unsent draft — autosaved as you type so a refresh never loses notes. */
const DRAFT_KEY = "bcc-live-note-draft-v2";

interface NoteDraft {
  title: string;
  ref: string;
  body: string;
  editingId: string | null;
  updatedAt: number;
}

function loadDraft(): NoteDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<NoteDraft>;
    if (d && (typeof d.title === "string" || typeof d.ref === "string" || typeof d.body === "string")) {
      return {
        title: typeof d.title === "string" ? d.title : "",
        ref: typeof d.ref === "string" ? d.ref : "",
        body: typeof d.body === "string" ? d.body : "",
        editingId: typeof d.editingId === "string" ? d.editingId : null,
        updatedAt: typeof d.updatedAt === "number" ? d.updatedAt : 0,
      };
    }
  } catch {
    /* ignore */
  }
  return null;
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

/* Rich-text note bodies (stored as HTML from the WYSIWYG editor). */
function looksLikeHtml(s: string): boolean {
  return /<\/?(b|strong|i|em|u|p|div|br|ul|ol|li|h[1-6]|span|font)[\s>]/i.test(s);
}

/** Strip scripts + event handlers before rendering stored HTML. */
function stripRiskyHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script\s*>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

/** Legacy plain-text notes used **bold** / *italic* / __underline__ markers — render them. */
function legacyMdToHtml(s: string): string {
  const esc = s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return esc
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\n]+?)\*/g, "$1<em>$2</em>")
    .replace(/__(.+?)__/g, "<u>$1</u>");
}

/** Renderable HTML for a saved note body (new rich text or legacy markers). */
function noteBodyHtml(body: string): string {
  if (!body) return "";
  return looksLikeHtml(body) ? stripRiskyHtml(body) : legacyMdToHtml(body);
}

/** Plain text for copy / export / search / word count. */
function htmlToText(html: string): string {
  if (!html) return "";
  if (!looksLikeHtml(html)) return html;
  return html
    .replace(/<\/(p|div|h[1-6]|blockquote|li|ul|ol)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function fmtNoteDate(ts: number) {
  try {
    return new Date(ts).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

/* ------------------------------ In-place Bible ------------------------------ */
/* Chapter text: bolls.life (free, CORS-open). Book ids 1–66, canonical order. */

interface BibleVersion {
  id: string;
  short: string;
  name: string;
  language: string;
  /** Swahili-scripture versions show Swahili book names in the pickers. */
  swahiliNames?: boolean;
  /** External versions open in another free app instead of reading here. */
  external?: {
    blurb: string;
    url: (usfm: string, chapter: number) => string;
    cta: string;
  };
}

const BIBLE_VERSIONS: BibleVersion[] = [
  { id: "web", short: "WEB", name: "World English Bible", language: "English" },
  { id: "kjv", short: "KJV", name: "King James Version", language: "English" },
  { id: "nkjv", short: "NKJV", name: "New King James Version", language: "English" },
  { id: "amp", short: "AMP", name: "Amplified Bible (2015)", language: "English" },
  { id: "nlt", short: "NLT", name: "New Living Translation", language: "English" },
  { id: "gnt", short: "GNT", name: "Good News Translation", language: "English" },
  { id: "bsb", short: "BSB", name: "Berean Standard Bible", language: "English" },
  { id: "asv", short: "ASV", name: "American Standard Version", language: "English" },
  { id: "suv", short: "SUV", name: "Swahili Union Version", language: "Kiswahili", swahiliNames: true },
  {
    id: "mbs",
    short: "MBS",
    name: "Biblia Sinyati (Maasai)",
    language: "Maa",
    external: {
      blurb: "The full Maasai Bible, free in the YouVersion Bible App.",
      url: (usfm, chapter) => `https://www.bible.com/bible/1816/${usfm}.${chapter}.MBS`,
      cta: "Open in YouVersion (free)",
    },
  },
];

const BIBLE_STORAGE_KEY = "bcc-bible-translation";

interface BibleBook {
  /** bolls numeric id (1–66) */
  id: number;
  /** USFM code — used for the Maasai YouVersion deep link */
  usfm: string;
  name: string;
  chapters: number;
}

const BIBLE_BOOKS: BibleBook[] = [
  { id: 1, usfm: "GEN", name: "Genesis", chapters: 50 }, { id: 2, usfm: "EXO", name: "Exodus", chapters: 40 },
  { id: 3, usfm: "LEV", name: "Leviticus", chapters: 27 }, { id: 4, usfm: "NUM", name: "Numbers", chapters: 36 },
  { id: 5, usfm: "DEU", name: "Deuteronomy", chapters: 34 }, { id: 6, usfm: "JOS", name: "Joshua", chapters: 24 },
  { id: 7, usfm: "JDG", name: "Judges", chapters: 21 }, { id: 8, usfm: "RUT", name: "Ruth", chapters: 4 },
  { id: 9, usfm: "1SA", name: "1 Samuel", chapters: 31 }, { id: 10, usfm: "2SA", name: "2 Samuel", chapters: 24 },
  { id: 11, usfm: "1KI", name: "1 Kings", chapters: 22 }, { id: 12, usfm: "2KI", name: "2 Kings", chapters: 25 },
  { id: 13, usfm: "1CH", name: "1 Chronicles", chapters: 29 }, { id: 14, usfm: "2CH", name: "2 Chronicles", chapters: 36 },
  { id: 15, usfm: "EZR", name: "Ezra", chapters: 10 }, { id: 16, usfm: "NEH", name: "Nehemiah", chapters: 13 },
  { id: 17, usfm: "EST", name: "Esther", chapters: 10 }, { id: 18, usfm: "JOB", name: "Job", chapters: 42 },
  { id: 19, usfm: "PSA", name: "Psalms", chapters: 150 }, { id: 20, usfm: "PRO", name: "Proverbs", chapters: 31 },
  { id: 21, usfm: "ECC", name: "Ecclesiastes", chapters: 12 }, { id: 22, usfm: "SNG", name: "Song of Solomon", chapters: 8 },
  { id: 23, usfm: "ISA", name: "Isaiah", chapters: 66 }, { id: 24, usfm: "JER", name: "Jeremiah", chapters: 52 },
  { id: 25, usfm: "LAM", name: "Lamentations", chapters: 5 }, { id: 26, usfm: "EZK", name: "Ezekiel", chapters: 48 },
  { id: 27, usfm: "DAN", name: "Daniel", chapters: 12 }, { id: 28, usfm: "HOS", name: "Hosea", chapters: 14 },
  { id: 29, usfm: "JOL", name: "Joel", chapters: 3 }, { id: 30, usfm: "AMO", name: "Amos", chapters: 9 },
  { id: 31, usfm: "OBA", name: "Obadiah", chapters: 1 }, { id: 32, usfm: "JON", name: "Jonah", chapters: 4 },
  { id: 33, usfm: "MIC", name: "Micah", chapters: 7 }, { id: 34, usfm: "NAM", name: "Nahum", chapters: 3 },
  { id: 35, usfm: "HAB", name: "Habakkuk", chapters: 3 }, { id: 36, usfm: "ZEP", name: "Zephaniah", chapters: 3 },
  { id: 37, usfm: "HAG", name: "Haggai", chapters: 2 }, { id: 38, usfm: "ZEC", name: "Zechariah", chapters: 14 },
  { id: 39, usfm: "MAL", name: "Malachi", chapters: 4 }, { id: 40, usfm: "MAT", name: "Matthew", chapters: 28 },
  { id: 41, usfm: "MRK", name: "Mark", chapters: 16 }, { id: 42, usfm: "LUK", name: "Luke", chapters: 24 },
  { id: 43, usfm: "JHN", name: "John", chapters: 21 }, { id: 44, usfm: "ACT", name: "Acts", chapters: 28 },
  { id: 45, usfm: "ROM", name: "Romans", chapters: 16 }, { id: 46, usfm: "1CO", name: "1 Corinthians", chapters: 16 },
  { id: 47, usfm: "2CO", name: "2 Corinthians", chapters: 13 }, { id: 48, usfm: "GAL", name: "Galatians", chapters: 6 },
  { id: 49, usfm: "EPH", name: "Ephesians", chapters: 6 }, { id: 50, usfm: "PHP", name: "Philippians", chapters: 4 },
  { id: 51, usfm: "COL", name: "Colossians", chapters: 4 }, { id: 52, usfm: "1TH", name: "1 Thessalonians", chapters: 5 },
  { id: 53, usfm: "2TH", name: "2 Thessalonians", chapters: 3 }, { id: 54, usfm: "1TI", name: "1 Timothy", chapters: 6 },
  { id: 55, usfm: "2TI", name: "2 Timothy", chapters: 4 }, { id: 56, usfm: "TIT", name: "Titus", chapters: 3 },
  { id: 57, usfm: "PHM", name: "Philemon", chapters: 1 }, { id: 58, usfm: "HEB", name: "Hebrews", chapters: 13 },
  { id: 59, usfm: "JAS", name: "James", chapters: 5 }, { id: 60, usfm: "1PE", name: "1 Peter", chapters: 5 },
  { id: 61, usfm: "2PE", name: "2 Peter", chapters: 3 }, { id: 62, usfm: "1JN", name: "1 John", chapters: 5 },
  { id: 63, usfm: "2JN", name: "2 John", chapters: 1 }, { id: 64, usfm: "3JN", name: "3 John", chapters: 1 },
  { id: 65, usfm: "JUD", name: "Jude", chapters: 1 }, { id: 66, usfm: "REV", name: "Revelation", chapters: 22 },
];

/** Swahili Union Version book names (full 66-book canon). */
const SWAHILI_NAMES: Record<number, string> = {
  1: "Mwanzo", 2: "Kutoka", 3: "Walawi", 4: "Hesabu", 5: "Kumbukumbu la Sheria", 6: "Yoshua",
  7: "Waamuzi", 8: "Ruthu", 9: "1 Samueli", 10: "2 Samueli", 11: "1 Wafalme", 12: "2 Wafalme",
  13: "1 Mambo ya Nyakati", 14: "2 Mambo ya Nyakati", 15: "Ezra", 16: "Nehemia", 17: "Esta",
  18: "Yobu", 19: "Zaburi", 20: "Methali", 21: "Mhubiri", 22: "Wimbo Ulio Bora", 23: "Isaya",
  24: "Yeremia", 25: "Maombolezo", 26: "Ezekieli", 27: "Danieli", 28: "Hosea", 29: "Yoeli",
  30: "Amosi", 31: "Obadia", 32: "Yona", 33: "Mika", 34: "Nahumu", 35: "Habakuki", 36: "Sefania",
  37: "Hagai", 38: "Zekaria", 39: "Malaki", 40: "Mathayo", 41: "Marko", 42: "Luka", 43: "Yohane",
  44: "Matendo", 45: "Waroma", 46: "1 Wakorintho", 47: "2 Wakorintho", 48: "Wagalatia", 49: "Waefeso",
  50: "Wafilipi", 51: "Wakolosai", 52: "1 Wathesalonike", 53: "2 Wathesalonike", 54: "1 Timotheo",
  55: "2 Timotheo", 56: "Tito", 57: "Filemoni", 58: "Waebrania", 59: "Yakobo", 60: "1 Petro",
  61: "2 Petro", 62: "1 Yohane", 63: "2 Yohane", 64: "3 Yohane", 65: "Yuda", 66: "Ufunuo",
};

function bookLabel(bookId: number, translation: string): string {
  if (translation === "suv") return SWAHILI_NAMES[bookId] ?? "";
  return BIBLE_BOOKS.find((b) => b.id === bookId)?.name ?? "";
}

/** Common abbreviations so "Jn 3:16", "Zab 23", "1 Yoh 1:9" all work. */
const BOOK_ALIASES: Record<number, string[]> = {
  1: ["gen", "ge", "mwanzo"], 2: ["exo", "ex", "kutoka"], 3: ["lev", "le", "walawi"],
  4: ["num", "nu", "hesabu"], 5: ["deu", "de", "dt", "kumbukumbu"], 6: ["jos", "josh", "yoshua"],
  7: ["jdg", "judg", "waamuzi"], 8: ["rut", "ru", "ruthu"], 9: ["1sa", "1sam", "1 samueli"],
  10: ["2sa", "2sam", "2 samueli"], 11: ["1ki", "1kgs", "1 wafalme"], 12: ["2ki", "2kgs", "2 wafalme"],
  13: ["1ch", "1chron", "1 mambo"], 14: ["2ch", "2chron", "2 mambo"], 15: ["ezr", "ezra"],
  16: ["neh", "ne", "nehemia"], 17: ["est", "es", "esta"], 18: ["job", "jb", "yobu"],
  19: ["psa", "ps", "psalm", "psalms", "zaburi", "zab"], 20: ["pro", "pr", "prov", "methali"],
  21: ["ecc", "ec", "eccl", "mhubiri"], 22: ["sng", "song", "wimbo"], 23: ["isa", "is", "isaya"],
  24: ["jer", "je", "yeremia"], 25: ["lam", "la", "maombolezo"], 26: ["ezk", "eze", "ezekieli"],
  27: ["dan", "da", "dn", "danieli"], 28: ["hos", "ho", "hosea"], 29: ["jol", "jl", "yoeli"],
  30: ["amo", "am", "amosi"], 31: ["oba", "ob", "obadia"], 32: ["jon", "jnh", "yona"],
  33: ["mic", "mi", "mika"], 34: ["nam", "na", "nahumu"], 35: ["hab", "hb", "habakuki"],
  36: ["zep", "zp", "sefania"], 37: ["hag", "hg", "hagai"], 38: ["zec", "zc", "zekaria"],
  39: ["mal", "ml", "malaki"], 40: ["mat", "mt", "matt", "mathayo"], 41: ["mrk", "mk", "marko"],
  42: ["luk", "lk", "luka"], 43: ["jhn", "jn", "john", "yohane"], 44: ["act", "ac", "matendo"],
  45: ["rom", "ro", "rm", "waroma"], 46: ["1co", "1cor", "1 wakorintho"], 47: ["2co", "2cor", "2 wakorintho"],
  48: ["gal", "ga", "wagalatia"], 49: ["eph", "ep", "waefeso"], 50: ["php", "phil", "wafilipi"],
  51: ["col", "wakolosai"], 52: ["1th", "1thes", "1 wathesalonike"], 53: ["2th", "2thes", "2 wathesalonike"],
  54: ["1ti", "1tim", "1 timotheo"], 55: ["2ti", "2tim", "2 timotheo"], 56: ["tit", "ti", "tito"],
  57: ["phm", "philem", "filemoni"], 58: ["heb", "he", "waebrania"], 59: ["jas", "jam", "yakobo"],
  60: ["1pe", "1pet", "1 petro"], 61: ["2pe", "2pet", "2 petro"], 62: ["1jn", "1john", "1 yohane"],
  63: ["2jn", "2john", "2 yohane"], 64: ["3jn", "3john", "3 yohane"], 65: ["jud", "judg", "yuda"],
  66: ["rev", "re", "ufunuo"],
};

/** Parse "Book Chapter[:Verse[-Verse]]" against English + Swahili names. */
function parseReference(input: string): { bookId: number; chapter: number; verses: number[] } | null {
  const norm = input.toLowerCase().replace(/\./g, " ").replace(/\s+/g, " ").trim();
  if (!norm) return null;
  // Longest alias first so "1 john" wins over "john", "judges" over "jude".
  const candidates: { alias: string; bookId: number }[] = [];
  BIBLE_BOOKS.forEach((b) => {
    candidates.push({ alias: b.name.toLowerCase(), bookId: b.id });
    (BOOK_ALIASES[b.id] ?? []).forEach((a) => candidates.push({ alias: a, bookId: b.id }));
    const sw = SWAHILI_NAMES[b.id]?.toLowerCase();
    if (sw) candidates.push({ alias: sw, bookId: b.id });
  });
  candidates.sort((a, b2) => b2.alias.length - a.alias.length);
  for (const c of candidates) {
    if (norm === c.alias || norm.startsWith(`${c.alias} `)) {
      const rest = norm.slice(c.alias.length).trim();
      // Chapter[:Verse[-Verse]] — also tolerate a space instead of the
      // colon ("john 3 16", "zab 23 1", "john 3.16") so it never falls
      // through to keyword search and returns 0 results.
      const m = rest.match(/^(\d+)(?:\s*[:\s]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
      if (!m) return null;
      const book = BIBLE_BOOKS.find((b) => b.id === c.bookId)!;
      const chapter = Math.min(Math.max(parseInt(m[1], 10), 1), book.chapters);
      if (!m[2]) return { bookId: book.id, chapter, verses: [] };
      const vStart = Math.max(parseInt(m[2], 10), 1);
      const vEnd = m[3] ? Math.max(parseInt(m[3], 10), vStart) : vStart;
      const verses: number[] = [];
      for (let v = vStart; v <= Math.min(vEnd, vStart + 60); v++) verses.push(v);
      return { bookId: book.id, chapter, verses };
    }
  }
  return null;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|div)[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

interface BibleVerse {
  book_id: number;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

interface BibleData {
  reference: string;
  translationName: string;
  verses: BibleVerse[];
  highlight: number[];
}

interface BollsVerse {
  pk?: number;
  verse?: number;
  text?: string;
}

interface BibleSearchHit {
  book: number;
  chapter: number;
  verse: number;
  text: string;
}

interface BollsSearchResponse {
  total?: number;
  results?: { book?: number; chapter?: number; verse?: number; text?: string }[];
}

/** Keyword search ("peace", "upendo") — bolls.life full-text find, lexical match. */
async function searchVerses(query: string, translation: string, limit = 20): Promise<{ hits: BibleSearchHit[]; total: number }> {
  const slug = translation.toUpperCase();
  const toHits = (data: BollsSearchResponse): BibleSearchHit[] =>
    (Array.isArray(data.results) ? data.results : [])
      .filter((r) => typeof r.book === "number" && typeof r.chapter === "number" && typeof r.verse === "number" && typeof r.text === "string")
      .map((r) => ({
        book: r.book as number,
        chapter: r.chapter as number,
        verse: r.verse as number,
        text: stripHtml(r.text as string),
      }));
  const run = async (extra: string): Promise<BollsSearchResponse> => {
    const res = await fetch(
      `https://bolls.life/v2/find/${slug}?search=${encodeURIComponent(query)}${extra}&limit=${limit}&page=1`
    );
    if (!res.ok) throw new Error("Search isn't available for this version — try WEB or KJV.");
    return (await res.json()) as BollsSearchResponse;
  };
  // Exact-phrase match first (predictable results)…
  let data = await run("&match_whole=true");
  let hits = toHits(data);
  // …then fall back to similarity search so phrases like
  // "the Lord is my shepherd" still return verses instead of 0 results.
  if (hits.length === 0) {
    data = await run("");
    hits = toHits(data);
  }
  return { hits, total: typeof data.total === "number" ? data.total : hits.length };
}

/** Exact chapter load — works for every in-app translation. */
async function fetchChapter(bookId: number, chapter: number, translation: string): Promise<BibleData> {
  // bolls.life slugs are UPPERCASE (e.g. WEB, KJV) — lowercase returns [].
  const slug = translation.toUpperCase();
  const res = await fetch(`https://bolls.life/get-text/${slug}/${bookId}/${chapter}/`);
  if (!res.ok) throw new Error("That chapter isn't in this translation — try another version.");
  const items = (await res.json()) as BollsVerse[];
  const verses: BibleVerse[] = (Array.isArray(items) ? items : [])
    .filter((v) => typeof v.verse === "number" && typeof v.text === "string")
    .map((v) => ({
      book_id: bookId,
      book_name: bookLabel(bookId, translation),
      chapter,
      verse: v.verse as number,
      text: stripHtml(v.text as string),
    }));
  if (verses.length === 0) throw new Error("That chapter isn't in this translation — try another version.");
  const vName = BIBLE_VERSIONS.find((v) => v.id === translation)?.name ?? translation;
  return {
    reference: `${verses[0].book_name} ${chapter}`,
    translationName: vName,
    verses,
    highlight: [],
  };
}

function idFromLink(link: string): string {
  const m = link.match(/[?&]v=([^&#]+)/);
  return m ? m[1] : "";
}

/* --------------------------------- Page ---------------------------------- */

/**
 * Watch Live — the live EVENT room.
 * Ruach's room layout (player + tabbed companion panel), dressed in the
 * BCC theme: navy room, gold accents, red reserved for the live signal.
 * /sermons is the on-demand archive; this page is "be there now".
 */
export default function Live() {
  const { isLive, title, embedUrl, watchUrl } = useLiveBroadcast();
  const summitStatus = getSummitStatus();
  // Red badge only for a CONFIRMED live broadcast; during summit week with
  // no confirmed stream show a neutral gold badge so nobody is misled.
  const showLiveBadge = isLive;
  const showSummitBadge = !isLive && summitStatus === "live";
  const src = embedUrl ?? youtubeLiveStreamEmbed;
  const outUrl = watchUrl ?? youtubeChannelLiveUrl;
  // Player source: "live" attempts the live broadcast, "replays" plays the
  // uploads playlist (always playable — never an error slate).
  const [playerMode, setPlayerMode] = useState<"live" | "replays">("live");
  useEffect(() => {
    if (isLive) setPlayerMode("live");
  }, [isLive]);

  const [videoHidden, setVideoHidden] = useState(false);
  const [tab, setTab] = useState<LiveTab>("notes");

  /* Notes state */
  const [notes, setNotes] = useState<Note[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nTitle, setNTitle] = useState("");
  const [nRef, setNRef] = useState("");
  const [nBody, setNBody] = useState("");
  const [noteQuery, setNoteQuery] = useState("");
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const noteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNotes(loadNotes());
    // Restore an autosaved draft (unsent note) so typing is never lost.
    const d = loadDraft();
    if (d && (d.title || d.ref || d.body)) {
      setNTitle(d.title);
      setNRef(d.ref);
      setNBody(d.body);
      if (d.editingId) setEditingId(d.editingId);
      toast({ title: "Unsent draft restored" });
    }
  }, []);

  const saveNotes = (next: Note[]) => {
    setNotes(next);
    persistNotes(next);
  };

  /* Autosave + undo/redo for the note draft. */
  const [draftState, setDraftState] = useState<"idle" | "saving" | "saved">("idle");

  // Autosave the unsent draft (debounced) — a refresh never loses typing.
  useEffect(() => {
    if (!nTitle && !nRef && !nBody) {
      setDraftState("idle");
      return;
    }
    setDraftState("saving");
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ title: nTitle, ref: nRef, body: nBody, editingId, updatedAt: Date.now() } satisfies NoteDraft)
        );
      } catch {
        /* ignore */
      }
      setDraftState("saved");
    }, 800);
    return () => clearTimeout(t);
  }, [nTitle, nRef, nBody, editingId]);

  // Keep the WYSIWYG editor in sync when the draft changes programmatically
  // (undo/redo, edit note, new note, draft restore). Typing flows via onInput.
  useEffect(() => {
    const el = noteRef.current;
    if (el && el.innerHTML !== nBody) el.innerHTML = nBody;
  }, [nBody]);

  // Undo/redo history — snapshots of the whole draft, keystrokes coalesced
  // into ~1.2s runs so one undo steps back one burst of typing.
  interface DraftSnap {
    title: string;
    ref: string;
    body: string;
  }
  const pastRef = useRef<DraftSnap[]>([]);
  const futureRef = useRef<DraftSnap[]>([]);
  const lastPushRef = useRef(0);
  const [, forceHist] = useState(0);

  const snapDraft = (): DraftSnap => ({ title: nTitle, ref: nRef, body: nBody });

  const pushHistory = (s: DraftSnap) => {
    const top = pastRef.current[pastRef.current.length - 1];
    if (top && top.title === s.title && top.ref === s.ref && top.body === s.body) return;
    pastRef.current.push(s);
    if (pastRef.current.length > 50) pastRef.current.shift();
    futureRef.current = [];
    lastPushRef.current = Date.now();
  };

  /** Route every draft keystroke through here to keep undo history. */
  const handleDraftChange = (field: "title" | "ref" | "body", value: string) => {
    const prev = snapDraft();
    if (futureRef.current.length > 0) futureRef.current = [];
    if (Date.now() - lastPushRef.current > 1200) pushHistory(prev);
    if (field === "title") setNTitle(value);
    else if (field === "ref") setNRef(value);
    else setNBody(value);
    forceHist((x) => x + 1);
  };

  const applySnap = (s: DraftSnap) => {
    setNTitle(s.title);
    setNRef(s.ref);
    setNBody(s.body);
  };

  const undoDraft = () => {
    const prev = pastRef.current.pop();
    if (!prev) return;
    futureRef.current.push(snapDraft());
    applySnap(prev);
    lastPushRef.current = 0;
    forceHist((x) => x + 1);
    requestAnimationFrame(() => noteRef.current?.focus());
  };

  const redoDraft = () => {
    const next = futureRef.current.pop();
    if (!next) return;
    pastRef.current.push(snapDraft());
    lastPushRef.current = Date.now();
    applySnap(next);
    forceHist((x) => x + 1);
    requestAnimationFrame(() => noteRef.current?.focus());
  };

  const onDraftKeys = (e: React.KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "z" && !e.shiftKey) {
      e.preventDefault();
      undoDraft();
    } else if ((k === "z" && e.shiftKey) || k === "y") {
      e.preventDefault();
      redoDraft();
    }
  };

  const startNew = () => {
    setEditingId(null);
    setNTitle("");
    setNRef("");
    setNBody("");
    clearDraft();
    setDraftState("idle");
    pastRef.current = [];
    futureRef.current = [];
    lastPushRef.current = 0;
    forceHist((x) => x + 1);
  };

  const saveNote = () => {
    if (htmlToText(nBody).trim() === "") return;
    const body = nBody;
    if (editingId) {
      saveNotes(
        notes.map((n) =>
          n.id === editingId
            ? { ...n, title: nTitle.trim(), ref: nRef.trim(), body, updatedAt: Date.now() }
            : n
        )
      );
    } else {
      saveNotes([
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: nTitle.trim(),
          ref: nRef.trim(),
          body,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        ...notes,
      ]);
    }
    startNew();
  };

  const editNote = (n: Note) => {
    setEditingId(n.id);
    setNTitle(n.title);
    setNRef(n.ref);
    setNBody(n.body);
    // Fresh editing session — undo starts from this note's saved text.
    pastRef.current = [];
    futureRef.current = [];
    lastPushRef.current = 0;
    forceHist((x) => x + 1);
  };

  const deleteNote = (id: string) => {
    saveNotes(notes.filter((n) => n.id !== id));
    if (editingId === id) startNew();
  };

  const copyNote = async (n: Note) => {
    const text = `${n.title || "Sermon note"}\n${fmtNoteDate(n.createdAt)}${n.ref ? ` · ${n.ref}` : ""}\n\n${htmlToText(n.body)}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard unavailable */
    }
  };

  /** Rich-text toolbar — native bold / italic / underline / lists on the WYSIWYG editor. */
  const applyFormat = (kind: "bold" | "italic" | "underline" | "bullet" | "numbered") => {
    const el = noteRef.current;
    if (!el) return;
    // Snapshot first so one undo reverses the whole formatting step.
    pushHistory(snapDraft());
    el.focus();
    const cmd =
      kind === "bold" ? "bold"
      : kind === "italic" ? "italic"
      : kind === "underline" ? "underline"
      : kind === "bullet" ? "insertUnorderedList"
      : "insertOrderedList";
    try {
      document.execCommand(cmd, false);
    } catch {
      /* ignore */
    }
    // execCommand doesn't reliably fire input events — sync state by hand.
    lastPushRef.current = Date.now();
    setNBody(el.innerHTML);
    forceHist((x) => x + 1);
  };

  const visibleNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) =>
      `${n.title} ${n.ref} ${htmlToText(n.body)}`.toLowerCase().includes(q)
    );
  }, [notes, noteQuery]);

  const draftWords = useMemo(
    () => htmlToText(nBody).trim().split(/\s+/).filter(Boolean).length,
    [nBody]
  );

  /* Bible state */
  const [bBook, setBBook] = useState(43); // John
  const [bChapter, setBChapter] = useState(1);
  const [bTrans, setBTrans] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(BIBLE_STORAGE_KEY);
      return saved && BIBLE_VERSIONS.some((v) => v.id === saved) ? saved : "web";
    } catch {
      return "web";
    }
  });
  const [bData, setBData] = useState<BibleData | null>(null);
  const [bLoading, setBLoading] = useState(false);
  const [bError, setBError] = useState<string | null>(null);
  const [bRef, setBRef] = useState("");
  const [bSearch, setBSearch] = useState<BibleSearchHit[] | null>(null);
  const [bSearching, setBSearching] = useState(false);
  const [bSearchTotal, setBSearchTotal] = useState(0);
  const verseRefs = useRef<Map<number, HTMLParagraphElement>>(new Map());

  const activeVersion = BIBLE_VERSIONS.find((v) => v.id === bTrans) ?? BIBLE_VERSIONS[0];
  const isExternalVersion = Boolean(activeVersion.external);

  const loadChapter = async (bookId: number, chapter: number, translation: string, highlight: number[] = []) => {
    const version = BIBLE_VERSIONS.find((v) => v.id === translation);
    // A fresh chapter replaces any keyword results.
    setBSearch(null);
    // External versions (Maasai) open in YouVersion — just move the pickers.
    if (version?.external) {
      setBBook(bookId);
      setBChapter(chapter);
      setBData(null);
      setBError(null);
      setBLoading(false);
      return;
    }
    setBLoading(true);
    setBError(null);
    try {
      const data = await fetchChapter(bookId, chapter, translation);
      data.highlight = highlight;
      setBData(data);
      setBBook(bookId);
      setBChapter(data.verses[0]?.chapter ?? chapter);
    } catch (e) {
      setBError(e instanceof Error ? e.message : "Could not load that passage.");
    } finally {
      setBLoading(false);
    }
  };

  /** Free-text search: "John 3:16" loads + highlights the verse; any other words run a keyword search. */
  const loadRef = async (query: string, translation: string) => {
    const parsed = parseReference(query);
    if (parsed) {
      await loadChapter(parsed.bookId, parsed.chapter, translation, parsed.verses);
      return;
    }
    const q = query.trim();
    if (q.length < 3) {
      setBError("Type a reference (e.g. John 3:16) or at least 3 letters to search by keyword.");
      return;
    }
    setBSearching(true);
    setBError(null);
    try {
      const { hits, total } = await searchVerses(q, translation);
      setBSearch(hits);
      setBSearchTotal(total);
      if (hits.length === 0) setBError(`No verses found for “${q}” — try different words.`);
    } catch (e) {
      setBError(e instanceof Error ? e.message : "Search failed — check your connection and try again.");
    } finally {
      setBSearching(false);
    }
  };

  // Lazy-load the opening chapter the first time the Bible tab opens.
  useEffect(() => {
    if (tab === "bible" && !bData && !bLoading && !bError) {
      void loadChapter(bBook, bChapter, bTrans);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // Scroll a searched verse into view once the chapter renders.
  useEffect(() => {
    if (bData && bData.highlight.length > 0) {
      const el = verseRefs.current.get(bData.highlight[0]);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [bData]);

  const maxChapter = BIBLE_BOOKS.find((b) => b.id === bBook)?.chapters ?? 1;

  const goChapter = (bookId: number, chapter: number) => {
    void loadChapter(bookId, chapter, bTrans);
  };

  const stepChapter = (dir: 1 | -1) => {
    const idx = BIBLE_BOOKS.findIndex((b) => b.id === bBook);
    if (dir === 1) {
      if (bChapter < maxChapter) goChapter(bBook, bChapter + 1);
      else if (idx < BIBLE_BOOKS.length - 1) goChapter(BIBLE_BOOKS[idx + 1].id, 1);
    } else {
      if (bChapter > 1) goChapter(bBook, bChapter - 1);
      else if (idx > 0) {
        const prev = BIBLE_BOOKS[idx - 1];
        goChapter(prev.id, prev.chapters);
      }
    }
  };

  const switchTranslation = (t: string) => {
    setBTrans(t);
    try {
      localStorage.setItem(BIBLE_STORAGE_KEY, t);
    } catch {
      /* ignore */
    }
    void loadChapter(bBook, bChapter, t);
  };

  /* Copy verses / send them to the sermon-note draft (My Notes tab). */
  const formatVerseLine = (v: BibleVerse) =>
    `${v.book_name} ${v.chapter}:${v.verse} — ${v.text.trim()} (${activeVersion.short})`;

  const copyVerse = async (v: BibleVerse) => {
    try {
      await navigator.clipboard.writeText(formatVerseLine(v));
      toast({ title: "Verse copied — paste it anywhere" });
    } catch {
      toast({ title: "Copy failed", description: "Your browser blocked clipboard access.", variant: "destructive" });
    }
  };

  const copyPassage = async () => {
    if (!bData) return;
    const text = `${bData.reference} · ${bData.translationName}\n\n${bData.verses.map(formatVerseLine).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Passage copied — paste it anywhere" });
    } catch {
      toast({ title: "Copy failed", description: "Your browser blocked clipboard access.", variant: "destructive" });
    }
  };

  /* Manual highlighter — tap verses to mark them, pick a color, copy yourself. */
  const MARK_COLORS = [
    { id: "yellow", swatch: "bg-yellow-300", mark: "bg-yellow-200/80 ring-yellow-400" },
    { id: "green", swatch: "bg-green-300", mark: "bg-green-200/80 ring-green-400" },
    { id: "pink", swatch: "bg-pink-300", mark: "bg-pink-200/80 ring-pink-400" },
    { id: "blue", swatch: "bg-sky-300", mark: "bg-sky-200/80 ring-sky-400" },
  ] as const;
  const [markColor, setMarkColor] = useState<string>("yellow");
  const [marks, setMarks] = useState<Record<number, string>>({});

  // Fresh chapter/version → fresh marks.
  useEffect(() => {
    setMarks({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bBook, bChapter, bTrans]);

  const markClass = (colorId: string) =>
    MARK_COLORS.find((c) => c.id === colorId)?.mark ?? MARK_COLORS[0].mark;

  const toggleMark = (verse: number) => {
    // Don't toggle when the user was actually selecting text to copy.
    if (window.getSelection()?.toString()) return;
    setMarks((prev) => {
      if (prev[verse]) {
        const next = { ...prev };
        delete next[verse];
        return next;
      }
      return { ...prev, [verse]: markColor };
    });
  };

  const copyMarked = async () => {
    if (!bData) return;
    const picked = bData.verses
      .filter((v) => marks[v.verse])
      .sort((a, b2) => a.verse - b2.verse);
    if (picked.length === 0) {
      toast({ title: "No verses marked", description: "Tap verses to highlight them first." });
      return;
    }
    const text = `${bData.reference} · ${bData.translationName}\n\n${picked.map(formatVerseLine).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: `${picked.length} verse${picked.length === 1 ? "" : "s"} copied — paste anywhere` });
    } catch {
      toast({ title: "Copy failed", description: "Your browser blocked clipboard access.", variant: "destructive" });
    }
  };

  /* Past sermons (for the PAST tab) */
  const [past, setPast] = useState<{ id: string; title: string; thumb: string; date: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rss = encodeURIComponent(
          `https://www.youtube.com/feeds/videos.xml?channel_id=${youtubeChannelId}`
        );
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rss}&count=6`);
        if (!res.ok) return;
        const data = await res.json();
        const items = (data.items ?? [])
          .map((it: { link: string; title: string; pubDate?: string }) => {
            const id = idFromLink(it.link ?? "");
            return id ? { id, title: it.title ?? "Sermon", thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, date: it.pubDate ?? "" } : null;
          })
          .filter(Boolean)
          .slice(0, 4);
        if (!cancelled) setPast(items);
      } catch {
        /* offline — PAST tab shows the fallback link */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = () => window.location.reload();

  const tabs = (
    [
      { id: "notes", label: "My Notes", icon: NotebookPen, testId: "tab-live-notes" },
      { id: "bible", label: "Bible", icon: BookOpen, testId: "tab-live-bible" },
      { id: "past", label: "Past", icon: Radio, testId: "tab-live-past" },
      { id: "schedule", label: "Schedule", icon: CalendarDays, testId: "tab-live-schedule" },
    ] as const
  );

  return (
    <div>
      {/* Live room — navy room, gold accents, red reserved for the live signal */}
      <section className="bg-primary py-8 lg:py-12 relative overflow-hidden african-pattern">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 lg:px-8 max-w-[1500px]">
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.28em] text-accent">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  Church Online
                </p>
                <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-white">
                  {isLive ? (title ?? "Watch Live") : "Watch Live"}
                </h1>
                <p className="mt-1 text-sm text-white/60">
                  Sunday Services · 7:45 AM · 9:00 AM
                  {summitStatus === "live" ? ` · ${summit.name} ${summit.year} daily ${summit.time}` : " · Mawanga Kwa Budaa, Nakuru"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!videoHidden && (
                  <button
                    onClick={() => setVideoHidden(true)}
                    className="rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-white/80 hover:border-accent hover:text-accent transition-colors"
                    data-testid="button-live-hide-video"
                  >
                    Hide video
                  </button>
                )}
                <Link href="/sermons">
                  <span className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-white/80 hover:border-accent hover:text-accent transition-colors">
                    <Play size={13} /> Past sermons
                  </span>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_430px]">
            {/* Player — sticky rail: the stream stays pinned while the companion column scrolls */}
            <div className="min-w-0">
              <div
                className="relative overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-white/20 lg:sticky lg:top-24"
                data-testid="card-live-page-player"
              >
                {(showLiveBadge || showSummitBadge) && !videoHidden && (
                  <span
                    className={`absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] shadow-xl ${
                      showLiveBadge ? "bg-red-600 text-white" : "bg-accent text-primary"
                    }`}
                    data-testid="badge-live-now"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${showLiveBadge ? "animate-ping bg-white" : "bg-primary"}`} />
                      <span className={`relative inline-flex h-2 w-2 rounded-full ${showLiveBadge ? "bg-white" : "bg-primary"}`} />
                    </span>
                    {showLiveBadge ? "Live now" : `${summit.name} ${summit.year}`}
                  </span>
                )}
                {videoHidden ? (
                  <div className="flex aspect-video flex-col items-center justify-center gap-3 p-8 text-center">
                    <p className="font-serif text-2xl font-black text-white">Video hidden</p>
                    <p className="text-sm text-white/60">Take notes or read along — show the video any time.</p>
                    <Button onClick={() => setVideoHidden(false)} className="mt-1 rounded-full bg-accent font-bold text-primary hover:bg-accent/90" data-testid="button-live-show-video">
                      <Play size={15} className="mr-2" /> Show video
                    </Button>
                  </div>
                ) : isLive ? (
                  <div className="aspect-video w-full">
                    <iframe
                      key={src}
                      src={src}
                      title={title ?? "Live service"}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      data-testid="video-live-player"
                    />
                  </div>
                ) : (
                  // No confirmed live broadcast right now. The toggle lets the
                  // viewer attempt the live feed or fall back to replays —
                  // the playlist always plays, so the frame never dead-ends
                  // on YouTube's "video unavailable" slate.
                  <div>
                    <div className="flex items-center justify-center border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                      <div className="inline-flex rounded-full bg-white/10 p-1" role="tablist" aria-label="Player source">
                        {(["live", "replays"] as const).map((m) => (
                          <button
                            key={m}
                            role="tab"
                            aria-selected={playerMode === m}
                            onClick={() => setPlayerMode(m)}
                            data-testid={`button-player-${m}`}
                            className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
                              playerMode === m
                                ? "bg-white font-black text-primary"
                                : "font-bold text-white/60 hover:text-white"
                            }`}
                          >
                            {m === "live" ? "Live" : "Replays"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="aspect-video w-full">
                      <iframe
                        key={playerMode}
                        src={playerMode === "live" ? youtubeLiveStreamEmbed : youtubePlaylistEmbed}
                        title={playerMode === "live" ? "BCC Church live stream" : "BCC Church recent services"}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        data-testid={playerMode === "live" ? "video-live-player-fallback" : "video-live-replays"}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-2 border-t border-white/10 bg-white/[0.03] px-6 py-4 text-center">
                      <p className="text-xs text-white/60">
                        {playerMode === "live"
                          ? summitStatus === "live"
                            ? `The ${summit.name} ${summit.year} stream plays above while we're live — if it says unavailable, we're between sessions: try Replays or YouTube.`
                            : "The service plays above automatically when we're live — if it says unavailable, try Replays or YouTube."
                          : "Catch up with recent services above — switch to Live when the service starts."}
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <a
                          href={outUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-black text-white shadow-lg transition-transform hover:scale-105 hover:bg-red-500"
                          data-testid="button-live-watch-youtube"
                        >
                          <Youtube size={14} /> Watch on YouTube
                        </a>
                        <button
                          onClick={refresh}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-white/80 hover:border-white/60 hover:text-white transition-colors"
                          data-testid="button-live-refresh"
                        >
                          <RefreshCw size={14} /> Refresh
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Companion panel — Ruach's tab layout in BCC gold */}
            <div className="min-w-0">
              <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-white/20">
                <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50" role="tablist" aria-label="Live companion">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => setTab(t.id)}
                      data-testid={t.testId}
                      className={`relative flex flex-col items-center gap-1 px-1 py-3.5 text-[10px] font-black uppercase tracking-[0.14em] transition-colors ${
                        tab === t.id ? "text-primary" : "text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      {tab === t.id && <span className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-accent" />}
                      <t.icon size={17} />
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 sm:p-5 min-h-[480px]">
                  {tab === "notes" && (
                    <div data-testid="panel-live-notes">
                      {/* Toolbar */}
                      <div className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-1.5">
                        {(
                          [
                            { kind: "bold", icon: Bold, label: "Bold" },
                            { kind: "italic", icon: Italic, label: "Italic" },
                            { kind: "underline", icon: Underline, label: "Underline" },
                            { kind: "bullet", icon: List, label: "Bullet list" },
                            { kind: "numbered", icon: ListOrdered, label: "Numbered list" },
                          ] as const
                        ).map((b) => (
                          <button
                            key={b.kind}
                            onClick={() => applyFormat(b.kind)}
                            title={b.label}
                            aria-label={b.label}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-accent/15 hover:text-primary transition-colors"
                          >
                            <b.icon size={15} />
                          </button>
                        ))}
                        <span className="mx-1 h-5 w-px bg-slate-200" />
                        <button
                          onClick={undoDraft}
                          disabled={pastRef.current.length === 0}
                          title="Undo (Ctrl+Z)"
                          aria-label="Undo"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-accent/15 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                        >
                          <Undo2 size={15} />
                        </button>
                        <button
                          onClick={redoDraft}
                          disabled={futureRef.current.length === 0}
                          title="Redo (Ctrl+Y)"
                          aria-label="Redo"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-accent/15 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                        >
                          <Redo2 size={15} />
                        </button>
                        <span className="mx-1 h-5 w-px bg-slate-200" />
                        <button
                          onClick={startNew}
                          className="ml-auto rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-primary"
                        >
                          New
                        </button>
                        <button
                          onClick={() => downloadText("bcc-sermon-note-draft.txt", `${nTitle}\n${nRef}\n\n${htmlToText(nBody)}`)}
                          title="Download draft"
                          aria-label="Download draft"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-accent/15 hover:text-primary transition-colors"
                        >
                          <Download size={15} />
                        </button>
                      </div>

                      {/* Title + scripture */}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <input
                          value={nTitle}
                          onChange={(e) => handleDraftChange("title", e.target.value)}
                          onKeyDown={onDraftKeys}
                          placeholder="Title…"
                          aria-label="Note title"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:border-accent focus:outline-none"
                          data-testid="input-note-title"
                        />
                        <input
                          value={nRef}
                          onChange={(e) => handleDraftChange("ref", e.target.value)}
                          onKeyDown={onDraftKeys}
                          placeholder="Scripture…"
                          aria-label="Scripture reference"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-accent focus:outline-none"
                          data-testid="input-note-ref"
                        />
                      </div>

                      <div
                        ref={noteRef}
                        contentEditable
                        suppressContentEditableWarning
                        role="textbox"
                        aria-multiline
                        aria-label="Sermon notes"
                        data-placeholder="Take notes during the service…"
                        onInput={(e) => handleDraftChange("body", e.currentTarget.innerHTML)}
                        onKeyDown={onDraftKeys}
                        className="mt-2.5 min-h-[220px] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-800 focus:border-accent focus:outline-none [&:empty:before]:text-slate-400 [&:empty:before]:content-[attr(data-placeholder)] [&_em]:italic [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-bold [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5"
                        data-testid="input-live-note"
                      />

                      <Button
                        onClick={saveNote}
                        disabled={htmlToText(nBody).trim() === ""}
                        className="mt-3 w-full rounded-full bg-accent py-6 text-[15px] font-black text-primary hover:bg-accent/90 disabled:opacity-40"
                        data-testid="button-live-save-note"
                      >
                        <NotebookPen size={16} className="mr-2" /> {editingId ? "Update Note" : "Save Note"}
                      </Button>
                      <p className="mt-2 text-center text-[11px] font-semibold text-slate-400">
                        {draftWords} word{draftWords === 1 ? "" : "s"} ·{" "}
                        {draftState === "saved" ? (
                          <span className="text-green-600">✓ Autosaved</span>
                        ) : draftState === "saving" ? (
                          "Saving…"
                        ) : (
                          "notes stay on this device"
                        )}
                      </p>

                      {/* Saved notes */}
                      {notes.length > 0 && (
                        <div className="mt-4">
                          <label className="relative block">
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              value={noteQuery}
                              onChange={(e) => setNoteQuery(e.target.value)}
                              placeholder="Search saved notes…"
                              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-accent focus:outline-none"
                              data-testid="input-notes-search"
                            />
                          </label>
                          <div className="mt-3 space-y-2.5">
                            {visibleNotes.map((n) => (
                              <article key={n.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm" data-testid={`note-${n.id}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="text-sm font-bold text-slate-900 leading-snug">{n.title || "Untitled note"}</h4>
                                  <span className="shrink-0 text-[10px] font-semibold text-slate-400">{fmtNoteDate(n.updatedAt)}</span>
                                </div>
                                {n.ref && (
                                  <button
                                    onClick={() => { setBRef(n.ref); setTab("bible"); void loadRef(n.ref, bTrans); }}
                                    className="mt-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-accent/30"
                                    title="Open in Bible tab"
                                  >
                                    {n.ref}
                                  </button>
                                )}
                                {expandedNotes.has(n.id) ? (
                                  <div dangerouslySetInnerHTML={{ __html: noteBodyHtml(n.body) }} className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-slate-600 [&_em]:italic [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-bold [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5" />
                                ) : (
                                  <div dangerouslySetInnerHTML={{ __html: noteBodyHtml(n.body) }} className="mt-1.5 line-clamp-3 space-y-1 text-[13px] leading-relaxed text-slate-600 [&_em]:italic [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-bold [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5" />
                                )}
                                <button
                                  onClick={() => setExpandedNotes((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(n.id)) next.delete(n.id);
                                    else next.add(n.id);
                                    return next;
                                  })}
                                  aria-expanded={expandedNotes.has(n.id)}
                                  className="mt-1 text-[11px] font-black uppercase tracking-widest text-primary hover:underline"
                                >
                                  {expandedNotes.has(n.id) ? "Show less" : "Preview"}
                                </button>
                                <div className="mt-2 flex flex-wrap gap-1 border-t border-slate-100 pt-2">
                                  <button onClick={() => editNote(n)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-primary">
                                    <Pencil size={11} /> Edit
                                  </button>
                                  <button
                                    onClick={() => copyNote(n)}
                                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-primary"
                                  >
                                    <Copy size={11} /> Copy
                                  </button>
                                  <button
                                    onClick={() => {
                                      try {
                                        exportNotesPdf([{ ...n, body: htmlToText(n.body) }], `${noteFileSlug(n.title)}.pdf`);
                                        toast({ title: "PDF downloaded" });
                                      } catch {
                                        toast({ title: "PDF failed", description: "Could not generate the PDF.", variant: "destructive" });
                                      }
                                    }}
                                    title="Download this note as PDF"
                                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-primary"
                                  >
                                    <Download size={11} /> PDF
                                  </button>
                                  <button
                                    onClick={() => {
                                        void exportNotesDocx([{ ...n, body: htmlToText(n.body) }], `${noteFileSlug(n.title)}.docx`)
                                        .then(() => toast({ title: "Word file downloaded" }))
                                        .catch(() => toast({ title: "Word export failed", description: "Could not generate the file.", variant: "destructive" }));
                                    }}
                                    title="Download this note as Word"
                                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-primary"
                                  >
                                    <Download size={11} /> Word
                                  </button>
                                  <button onClick={() => deleteNote(n.id)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-red-600">
                                    <Trash2 size={11} /> Delete
                                  </button>
                                </div>
                              </article>
                            ))}
                            </div>
                          </div>
                      )}
                    </div>
                  )}

                  {tab === "bible" && (
                  <div data-testid="panel-live-bible">
                    <div className="flex items-end justify-between gap-2">
                      <PortalSelect
                        label="Version"
                        ariaLabel="Bible version"
                        testId="select-bible-translation"
                        value={bTrans}
                        placeholder="Choose version"
                        onChange={(v) => switchTranslation(v)}
                        className="min-w-0 flex-1"
                        options={[
                          ...BIBLE_VERSIONS.filter((v) => !v.external).map((v) => ({
                            value: v.id,
                            label: `${v.short} · ${v.name} (${v.language})`,
                            group: "Read here",
                          })),
                          ...BIBLE_VERSIONS.filter((v) => v.external).map((v) => ({
                            value: v.id,
                            label: `${v.short} · ${v.name} (${v.language})`,
                            group: "Open in another free app",
                          })),
                        ]}
                      />
                      <div className="flex shrink-0 gap-1.5 pb-[2px]">
                        <button onClick={() => stepChapter(-1)} aria-label="Previous chapter" className="flex h-[52px] w-11 items-center justify-center rounded-[5px] border border-[#DDE0E2] bg-white text-slate-500 hover:text-primary" data-testid="button-bible-prev">
                          <ChevronLeft size={16} />
                        </button>
                        <button onClick={() => stepChapter(1)} aria-label="Next chapter" className="flex h-[52px] w-11 items-center justify-center rounded-[5px] border border-[#DDE0E2] bg-white text-slate-500 hover:text-primary" data-testid="button-bible-next">
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>

                    {isExternalVersion && activeVersion.external ? (
                      <div className="mt-3 rounded-2xl border border-accent/30 bg-amber-50/60 p-5 text-center" data-testid="panel-bible-external">
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                          {activeVersion.name}
                        </p>
                        <p className="mx-auto mt-1.5 max-w-xs text-sm text-slate-600">{activeVersion.external.blurb}</p>
                        <p className="mt-2 text-sm font-bold text-slate-800">
                          {bookLabel(bBook, "en")} {bChapter}
                        </p>
                        <a
                          href={activeVersion.external.url(BIBLE_BOOKS.find((b) => b.id === bBook)?.usfm ?? "JHN", bChapter)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button className="mt-3 rounded-full bg-accent font-black text-primary hover:bg-accent/90" data-testid="button-bible-external-open">
                            <BookOpen size={15} className="mr-2" /> {activeVersion.external.cta}
                          </Button>
                        </a>
                        <p className="mt-2 text-[11px] text-slate-400">Pick a book + chapter above — the link follows you.</p>
                      </div>
                    ) : (
                    <>
                    <div className="mt-2.5 grid grid-cols-[1fr_92px] items-end gap-2">
                      <PortalSelect
                        label="Book"
                        ariaLabel="Book"
                        testId="select-bible-book"
                        value={String(bBook)}
                        onChange={(v) => goChapter(Number(v), 1)}
                        options={[
                          ...BIBLE_BOOKS.slice(0, 39).map((b) => ({
                            value: String(b.id),
                            label: bTrans === "suv" ? SWAHILI_NAMES[b.id] ?? b.name : b.name,
                            group: "Old Testament",
                          })),
                          ...BIBLE_BOOKS.slice(39).map((b) => ({
                            value: String(b.id),
                            label: bTrans === "suv" ? SWAHILI_NAMES[b.id] ?? b.name : b.name,
                            group: "New Testament",
                          })),
                        ]}
                      />
                        <PortalSelect
                          label="Chapter"
                          ariaLabel="Chapter"
                          testId="select-bible-chapter"
                          value={String(bChapter)}
                          onChange={(v) => goChapter(bBook, Number(v))}
                          options={Array.from({ length: maxChapter }, (_, i) => i + 1).map((c) => ({
                            value: String(c),
                            label: `Ch ${c}`,
                          }))}
                        />
                      </div>

                      <form
                        className="mt-2.5 flex gap-2"
                        onSubmit={(e) => { e.preventDefault(); if (bRef.trim()) void loadRef(bRef.trim(), bTrans); }}
                      >
                        <div className="relative flex-1">
                          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            value={bRef}
                            onChange={(e) => setBRef(e.target.value)}
                            placeholder="John 3:16, Zaburi 23… or words like “peace”"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-accent focus:outline-none"
                            data-testid="input-bible-ref"
                          />
                        </div>
                        <Button type="submit" className="rounded-xl bg-primary font-bold text-white hover:bg-primary/90" data-testid="button-bible-go">
                          Go
                        </Button>
                      </form>

                      {bSearching && (
                        <p className="mt-2 text-center text-[13px] font-semibold text-slate-500" data-testid="text-bible-searching">
                          Searching verses…
                        </p>
                      )}

                      {bSearch && !bSearching && (
                        <div className="mt-2 overflow-hidden rounded-2xl border border-accent/30 bg-white" data-testid="panel-bible-search-results">
                          <div className="flex items-center justify-between gap-2 bg-accent/10 px-3.5 py-2">
                            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                              {bSearch.length} result{bSearch.length === 1 ? "" : "s"}{bSearchTotal > bSearch.length ? ` of ${bSearchTotal}` : ""} — tap to open
                            </p>
                            <button
                              onClick={() => setBSearch(null)}
                              className="rounded-full px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-slate-400 hover:text-red-600"
                              aria-label="Clear search results"
                            >
                              Clear
                            </button>
                          </div>
                          {bSearch.length > 0 ? (
                            <div className="max-h-[300px] space-y-1 overflow-y-auto p-2">
                              {bSearch.map((h) => (
                                <button
                                  key={`${h.book}-${h.chapter}-${h.verse}`}
                                  onClick={() => void loadChapter(h.book, h.chapter, bTrans, [h.verse])}
                                  className="block w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-amber-50"
                                >
                                  <span className="text-[11px] font-black uppercase tracking-wider text-accent">
                                    {bookLabel(h.book, bTrans)} {h.chapter}:{h.verse}
                                  </span>
                                  <span className="mt-0.5 line-clamp-2 block font-serif text-[14px] leading-relaxed text-slate-700">
                                    {h.text}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="px-4 py-3 text-center text-[13px] text-slate-500">
                              No verses matched — try different words or a reference like John 3:16.
                            </p>
                          )}
                        </div>
                      )}

                      <div className="mt-3 min-h-[300px] rounded-2xl border border-accent/30 bg-amber-50/60 p-4" data-testid="text-bible-passage">
                        {bLoading ? (
                          <div className="space-y-2.5 pt-1">
                            {[0, 1, 2, 3, 4].map((i) => (
                              <div key={i} className="h-4 animate-pulse rounded bg-slate-200" style={{ width: `${92 - i * 9}%` }} />
                            ))}
                          </div>
                        ) : bError ? (
                          <div className="py-10 text-center">
                            <p className="font-bold text-slate-800">Couldn’t load that passage</p>
                            <p className="mx-auto mt-1 max-w-xs text-[13px] text-slate-500">{bError}</p>
                            <Button onClick={() => loadChapter(bBook, bChapter, bTrans)} variant="outline" className="mt-4 rounded-full" data-testid="button-bible-retry">
                              <RefreshCw size={14} className="mr-2" /> Try again
                            </Button>
                          </div>
                        ) : bData ? (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                                {bData.reference} · {bData.translationName}
                              </p>
                              <button
                                onClick={() => void copyPassage()}
                                title="Copy whole passage"
                                aria-label="Copy whole passage"
                                className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-primary"
                              >
                                <Copy size={12} /> Copy
                              </button>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                Tap verses to highlight:
                              </span>
                              {MARK_COLORS.map((c) => (
                                <button
                                  key={c.id}
                                  onClick={() => setMarkColor(c.id)}
                                  title={`${c.id} highlighter`}
                                  aria-label={`${c.id} highlighter`}
                                  aria-pressed={markColor === c.id}
                                  className={`h-6 w-6 rounded-full ${c.swatch} ring-2 ring-offset-1 transition ${
                                    markColor === c.id ? "ring-primary" : "ring-transparent hover:ring-slate-300"
                                  }`}
                                />
                              ))}
                              {Object.keys(marks).length > 0 && (
                                <>
                                  <button
                                    onClick={() => void copyMarked()}
                                    className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-primary hover:bg-accent/30"
                                  >
                                    <Copy size={12} /> Copy {Object.keys(marks).length}
                                  </button>
                                  <button
                                    onClick={() => setMarks({})}
                                    className="rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-red-600"
                                  >
                                    Clear
                                  </button>
                                </>
                              )}
                            </div>
                            <div className="mt-2.5 max-h-[420px] space-y-2 overflow-y-auto pr-1 font-serif text-[16px] leading-relaxed text-slate-800">
                              {bData.verses.map((v) => {
                                const lit = bData.highlight.includes(v.verse);
                                const marked = marks[v.verse];
                                return (
                                  <p
                                    key={`${v.chapter}-${v.verse}`}
                                    ref={(el) => {
                                      if (el) verseRefs.current.set(v.verse, el);
                                      else verseRefs.current.delete(v.verse);
                                    }}
                                    onClick={() => toggleMark(v.verse)}
                                    title="Tap to highlight"
                                    className={`group cursor-pointer select-text rounded-lg px-2 py-1 -mx-2 ring-1 transition-colors ${
                                      marked
                                        ? `${markClass(marked)}`
                                        : lit
                                          ? "bg-accent/20 ring-accent/50"
                                          : "ring-transparent hover:bg-slate-100"
                                    }`}
                                  >
                                    <sup className="mr-1.5 font-sans text-[10px] font-black text-accent">{v.verse}</sup>
                                    {v.text.trim()}
                                    <span className="ml-2 inline-flex items-center align-middle opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                                      <button
                                        onClick={(e) => { e.stopPropagation(); void copyVerse(v); }}
                                        title={`Copy ${v.book_name} ${v.chapter}:${v.verse}`}
                                        aria-label={`Copy ${v.book_name} ${v.chapter}:${v.verse}`}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-full font-sans text-slate-400 hover:bg-accent/20 hover:text-primary"
                                      >
                                        <Copy size={12} />
                                      </button>
                                    </span>
                                  </p>
                                );
                              })}
                            </div>
                            <p className="mt-2 text-[11px] text-slate-400">
                              Long-press any text to select &amp; copy it yourself, or tap verses to highlight then Copy.
                            </p>
                          </>
                        ) : null}
                      </div>
                    </>
                    )}
                    </div>
                  )}

                  {tab === "past" && (
                    <div data-testid="panel-live-past">
                      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Catch up before Sunday</p>
                      {past.length === 0 ? (
                        <div className="mt-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                          <p className="text-sm font-bold text-slate-700">Recent messages live here.</p>
                          <Link href="/sermons">
                            <Button className="mt-3 rounded-full bg-primary font-bold text-white" size="sm">
                              <Play size={14} className="mr-2" /> Browse sermons
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="mt-2.5 space-y-2.5">
                          {past.map((v) => (
                            <Link key={v.id} href="/sermons">
                              <span className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 transition-colors hover:border-accent">
                                <img src={v.thumb} alt="" loading="lazy" className="h-14 w-24 shrink-0 rounded-xl object-cover" />
                                <span className="min-w-0">
                                  <span className="block truncate text-[13px] font-bold text-slate-800 group-hover:text-primary">{v.title}</span>
                                  <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                                    <Play size={10} /> Tap to watch in sermons
                                  </span>
                                </span>
                              </span>
                            </Link>
                          ))}
                          <Link href="/sermons">
                            <span className="block cursor-pointer rounded-full border border-slate-200 py-2.5 text-center text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-primary">
                              All sermons →
                            </span>
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  {tab === "schedule" && (
                    <div data-testid="panel-live-schedule">
                      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">When are we live?</p>
                      <ul className="mt-2.5 space-y-2">
                        {site.services.map((s) => (
                          <li key={s.label} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px]">
                            <span className="font-bold text-slate-800">{s.label}</span>
                            <span className="whitespace-nowrap font-black text-primary">{s.time}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-[13px] text-slate-700">
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">{summit.name} {summit.year} · {summit.yearTheme}</p>
                        <p className="mt-1.5 flex items-center gap-2"><CalendarDays size={13} className="text-accent" /> {summit.dates}</p>
                        <p className="mt-0.5 flex items-center gap-2"><Clock size={13} className="text-accent" /> {summit.time} daily</p>
                        <p className="mt-0.5 flex items-center gap-2"><MapPin size={13} className="text-accent" /> {summit.venue}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Link href="/contact">
                            <Button size="sm" className="rounded-full bg-primary font-bold text-white">Join in person</Button>
                          </Link>
                          <Link href="/events">
                            <Button size="sm" variant="outline" className="rounded-full">All events</Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Give + contact */}
      <section className="bg-muted py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div>
            <div className="rounded-3xl bg-primary p-6 sm:p-8 text-white african-pattern relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center gap-5 justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-black">Worship through giving & stay connected</h2>
                  <p className="mt-1.5 text-white/65 text-[15px]">
                    Every stream is also on{" "}
                    <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="font-bold text-accent hover:underline">
                      our YouTube channel
                    </a>
                    {" "}· {site.contact.phone}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/giving">
                    <Button className="rounded-full bg-accent text-primary font-black" data-testid="button-live-give">
                      <Heart size={16} className="mr-2" /> Give online
                    </Button>
                  </Link>
                  <a href={whatsappChannelUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" className="rounded-full border-white/30 text-white hover:bg-white/10" data-testid="button-live-whatsapp">
                      <MessageCircle size={16} className="mr-2" /> Need help? WhatsApp us
                    </Button>
                  </a>
                  <a href={outUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" className="rounded-full border-white/30 text-white hover:bg-white/10">
                      <Youtube size={16} className="mr-2" /> YouTube channel
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
