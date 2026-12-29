/**
 * „Report a mistake“ (1.11.0): the app sends nothing by itself. It prepares a text that names the exercise, and the person decides
 * whether to post it on GitHub (public), mail it or copy it. No answers, no name and no progress are in it, only what is shown.
 */
import { REPO_URL } from './links.ts';

export interface ReportInfo {
  course: string;
  exerciseId: string;
  type: string;
  appVersion: string;
  contentVersion: string | number;
  lang: string;
}

/** Longer notes would exceed the length of an address that browsers and GitHub accept. */
export const NOTE_MAX = 1000;

export function reportText(info: ReportInfo, note: string): string {
  return [note.trim().slice(0, NOTE_MAX), '', '---', `Course: ${info.course}`, `Exercise: ${info.exerciseId} (${info.type})`, `Version: ${info.appVersion}, content ${info.contentVersion}`, `Explanations: ${info.lang}`].join('\n');
}
export const reportTitle = (info: ReportInfo): string => `Exercise ${info.exerciseId} (${info.course})`;
export const githubReport = (info: ReportInfo, note: string): string => `${REPO_URL}/issues/new?title=${encodeURIComponent(reportTitle(info))}&body=${encodeURIComponent(reportText(info, note))}`;
export const mailReport = (address: string, info: ReportInfo, note: string): string => `mailto:${address}?subject=${encodeURIComponent(reportTitle(info))}&body=${encodeURIComponent(reportText(info, note).replace(/\n/g, '\r\n'))}`;
