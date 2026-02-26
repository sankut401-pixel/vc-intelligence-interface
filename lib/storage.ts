import { CompanyList, SavedSearch } from "@/lib/types";

const LISTS_KEY = "vc_lists";
const SAVED_SEARCHES_KEY = "vc_saved_searches";
const NOTES_PREFIX = "vc_note_";

export function readLists(): CompanyList[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(LISTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CompanyList[];
  } catch {
    return [];
  }
}

export function writeLists(lists: CompanyList[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
}

export function readSavedSearches(): SavedSearch[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(SAVED_SEARCHES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SavedSearch[];
  } catch {
    return [];
  }
}

export function writeSavedSearches(saved: SavedSearch[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(saved));
}

export function readNote(companyId: string): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(`${NOTES_PREFIX}${companyId}`) ?? "";
}

export function writeNote(companyId: string, note: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${NOTES_PREFIX}${companyId}`, note);
}
