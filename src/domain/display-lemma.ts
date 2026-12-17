/** How a word is shown and asked for: nouns with their article. */
export function displayLemma(v: { lemma: string; pos: string; forms: string[] }): string {
  return v.pos === 'subst' && v.forms[0] ? v.forms[0] : v.lemma;
}
