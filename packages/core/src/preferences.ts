import { COPY_FORMATS, isCopyFormat, type CopyFormat } from './copy-format';
import { STORAGE_KEYS, readStored, writeStored, type StorageLike } from './storage';

export type ThemePreference = 'light' | 'dark';
export type LangPreference = 'zh' | 'en';

export function readThemePreference(storage?: StorageLike | null): ThemePreference {
  return readStored(STORAGE_KEYS.theme, storage) === 'dark' ? 'dark' : 'light';
}

export function writeThemePreference(theme: ThemePreference, storage?: StorageLike | null): void {
  writeStored(STORAGE_KEYS.theme, theme, storage);
}

export function readLangPreference(storage?: StorageLike | null): LangPreference {
  return readStored(STORAGE_KEYS.lang, storage) === 'en' ? 'en' : 'zh';
}

export function writeLangPreference(lang: LangPreference, storage?: StorageLike | null): void {
  writeStored(STORAGE_KEYS.lang, lang, storage);
}

export function readCopyFormatPreference(storage?: StorageLike | null): CopyFormat {
  const raw = readStored(STORAGE_KEYS.copyFormat, storage);
  return isCopyFormat(raw) ? raw : COPY_FORMATS[0];
}

export function writeCopyFormatPreference(format: CopyFormat, storage?: StorageLike | null): void {
  writeStored(STORAGE_KEYS.copyFormat, format, storage);
}
