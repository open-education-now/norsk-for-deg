# Model comparison (2026-12-07)

Models: gemma3:12b, gemma4:12b · runs per task: 3

| Task | gemma3:12b | gemma4:12b |
|---|---|---|
| Tutor: correct a mistake (German) | 3/3 ok, Ø 6.3 s | 3/3 ok, Ø 7.0 s |
| Tutor: explanation in English | 3/3 ok, Ø 5.7 s | 3/3 ok, Ø 3.7 s |
| Writing: feedback on own text | 3/3 ok, Ø 8.0 s | 3/3 ok, Ø 3.9 s |
| Explain a word (reading) | 3/3 ok, Ø 1.8 s | 3/3 ok, Ø 0.9 s |
| Learning recommendation | 3/3 ok, Ø 2.0 s | 3/3 ok, Ø 1.2 s |
| Role play: start + one answer | 3/3 ok, Ø 1.7 s | 3/3 ok, Ø 1.6 s |

## Individual results

*The raw answers below are reproduced unchanged (the tasks ask for German explanations).*

### gemma3:12b · Tutor: Fehler korrigieren (Deutsch) · run 1 (6.9 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "1f660054-d90f-4ff0-a6a4-a5a42a18154e",
 "reply": "Hei Mia!\n\nSchön, dass du dich meldest! Dein erster Satz ist fast richtig, aber es gibt ein paar kleine Fehler. **Im Norwegischen steht das finite Verb normalerweise an zweiter Stelle im Satz.**\n\nDu hast geschrieben: „I går jeg gikk til butikken…“. Das ist nicht ganz richtig. Es muss heißen: „I går gikk jeg til butikken…“ (Gestern ging ich zum Laden…).\n\nSchau dir das so an: Im Deutschen sagen wir „Gestern *ging* ich…“. Im Norwegischen ist die Reihenfolge ähnlich, nur dass das Verb an zweiter Stelle steht.\n\nDein zweiter Satz ist gut! Du kannst „Jeg liker ikke å jobbe på søndag“ so lassen. Es bedeutet: „Ich mag es nicht, am Sonntag zu arbeiten.“\n\nVersuchen wir es noch einmal: Wie würdest du sagen: „Gestern ging ich ins Kino“?",
 "structured": {
  "reply": "Hei Mia!\n\nSchön, dass du dich meldest! Dein erster Satz ist fast richtig, aber es gibt ein paar kleine Fehler. **Im Norwegischen steht das finite Verb normalerweise an zweiter Stelle im Satz.**\n\nDu hast geschrieben: „I går jeg gikk til butikken…“. Das ist nicht ganz richtig. Es muss heißen: „I går gikk jeg til butikken…“ (Gestern ging ich zum Laden…).\n\nSchau dir das so an: Im Deutschen sagen wir „Gestern *ging* ich…“. Im Norwegischen ist die Reihenfolge ähnlich, nur dass das Verb an zweiter Stelle steht.\n\nDein zweiter Satz ist gut! Du kannst „Jeg liker ikke å jobbe på søndag“ so lassen. Es bedeutet: „Ich mag es nicht, am Sonntag zu arbeiten.“\n\nVersuchen wir es noch einmal: Wie würdest du sagen: „Gestern ging ich ins Kino“?",
  "corrections": [
   {
    "original": "I går jeg gikk til butikken og kjøpte en melk.",
    "corrected": "I går gikk jeg til butikken og kjøpte en melk.",
    "explanation": "Die Wortstellung im Hauptsatz muss angepasst werden. Das finite Verb muss an zweiter Stelle stehen. Im Deutschen sagen wir: 'Gestern ging ich…'. Im Norwegischen: 'I går gikk jeg…'.",
    "category": "word_order_v2",
    "kind": "error"
   },
   {
    "original": "en melk",
    "corrected": "en melkekartong",
    "explanation": "Du hast 'en melk' geschrieben.  'Melk' ist einfach nur Milch. Wahrscheinlich wolltest du sagen 'eine Packung Milch'. Das wäre 'en melkekartong'.",
    "category": "vocabulary",
    "kind": "error"
   }
  ],
  "vocabulary_suggestions": [
   {
    "lemma": "melkekartong",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "Milchkarton",
    "example_no": null
   }
  ],
  "exercise_suggestion": {
   "
```

### gemma3:12b · Tutor: Erklärung auf Englisch · run 1 (5.9 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "64f5dad1-f71c-4626-8733-a8a719b8556f",
 "reply": "That's a great question, Mia! It can be confusing. \n\n'En' and 'ei' are both indefinite articles, similar to 'a' or 'an' in English. They are used before nouns. **The key difference is that 'en' is used before masculine and neuter nouns, while 'ei' is used before feminine nouns.**\n\nLet's break it down:\n\n*   **Masculine nouns:** Use 'en'. For example, 'en mann' (a man).\n*   **Neuter nouns:** Use 'en'. For example, 'en bil' (a car).\n*   **Feminine nouns:** Use 'ei'. For example, 'ei jente' (a girl).\n\nYou're already doing well! You correctly used 'en' with 'en bok' (a book) and 'ei' with 'ei jente' (a girl). It just takes practice to remember which nouns are masculine, feminine, or neuter.\n\nDo you want to try another example?",
 "structured": {
  "reply": "That's a great question, Mia! It can be confusing. \n\n'En' and 'ei' are both indefinite articles, similar to 'a' or 'an' in English. They are used before nouns. **The key difference is that 'en' is used before masculine and neuter nouns, while 'ei' is used before feminine nouns.**\n\nLet's break it down:\n\n*   **Masculine nouns:** Use 'en'. For example, 'en mann' (a man).\n*   **Neuter nouns:** Use 'en'. For example, 'en bil' (a car).\n*   **Feminine nouns:** Use 'ei'. For example, 'ei jente' (a girl).\n\nYou're already doing well! You correctly used 'en' with 'en bok' (a book) and 'ei' with 'ei jente' (a girl). It just takes practice to remember which nouns are masculine, feminine, or neuter.\n\nDo you want to try another example?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0
 }
}
```

### gemma3:12b · Schreiben: Feedback zu eigenem Text · run 1 (11.6 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var",
   "corrected": "I helgen var",
   "explanation": "Im Norwegischen steht das Verb oft direkt nach dem Subjekt. 'Jeg' (ich) ist hier unnötig, da 'var' (war) bereits die Person angibt.  Beispiel: 'Jeg er' (Ich bin), 'Han er' (Er ist).",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste",
   "corrected": "På søndag spiste vi",
   "explanation": "Auch hier gilt: Das Verb folgt direkt auf den Zeitangabe. 'Vi' (wir) ist hier das Subjekt und sollte am Ende des Satzes stehen.  Beispiel: 'I dag spiser jeg' (Heute esse ich).",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Det er flott at du skriver om helgen din! Du har forstått oppgaven.  Prøv å huske at verbet ofte kommer rett etter subjektet i norsk. Her er et lite eksempel: 'Jeg liker å lese bøker.' (Ich lese gerne Bücher). Fortsett å øve, og du vil snart skrive lange og fine tekster!",
 "off_task": false,
 "scores": {
  "spelling": 4,
  "grammar": 2,
  "vocabulary": 3,
  "style": 2,
  "clarity": 3,
  "naturalness": 2
 },
 "uncertainty": null,
 "model": "gemma3:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma3:12b · Wort erklären (Lesen) · run 1 (1.8 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, kuschelig, heimelig",
 "meaning_in_context": "In diesem Satz bedeutet 'koselig' so viel wie 'gemütlich' oder 'behaglich', beschreibt also das Gefühl, das man beim Sitzen am Kamin hat.",
 "forms": [
  "koseligere",
  "koseligst"
 ],
 "uncertainty": null,
 "model": "gemma3:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma3:12b · Lernempfehlung · run 1 (2.1 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Hallo Mia, da du noch ganz am Anfang stehst, konzentrieren wir uns zunächst auf die Grundlagen. Beginne mit der 'Hei!' Lektion, um dich mit den ersten Begrüßungen und Verabschiedungen vertraut zu machen. Achte dabei besonders auf die korrekte Aussprache und versuche, die Sätze nachzusprechen.  Denke auch an die bereits besprochenen Fehler zum Satzbau (V2) und dem passenden Wortschatz, um diese gleich zu festigen.  Kleine, regelmäßige Einheiten sind am effektivsten!",
 "focusCategories": [
  "vocabulary",
  "word_order_v2"
 ],
 "suggestedMinutes": 15,
 "source": "ai"
}
```

### gemma3:12b · Rollenspiel: Start + eine Antwort · run 1 (1.8 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "2fe3f85d-228f-444b-a98f-e6be501ef1b6",
 "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Einen Kaffee und einen Zimtschnecken. Noch etwas?)",
 "structured": {
  "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Einen Kaffee und einen Zimtschnecken. Noch etwas?)",
  "speak": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```

### gemma3:12b · Tutor: Fehler korrigieren (Deutsch) · run 2 (6.4 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "5e1644c2-0d54-4be2-b66a-010188f39a66",
 "reply": "Hei Mia!\n\nDein Norwegisch ist schon gut! Lass uns den ersten Satz mal anschauen. Du hast geschrieben: „I går jeg gikk til butikken og kjøpte en melk.“ Das bedeutet so viel wie „Gestern ging ich zum Laden und kaufte Milch“. \n\n**Im Norwegischen steht das finite Verb im Hauptsatz immer an zweiter Stelle.** Deswegen muss es vor „jeg“ (ich) kommen. Der richtige Satz lautet: „I går gikk jeg til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte Milch).\n\nDer zweite Satz ist schon richtig: „Jeg liker ikke å jobbe på søndag.“ (Ich mag es nicht, am Sonntag zu arbeiten).\n\nVersuch dich, wenn du kannst, an die neue Wortstellung zu gewöhnen. Es ist am Anfang vielleicht etwas schwierig, aber du wirst es schnell lernen!",
 "structured": {
  "reply": "Hei Mia!\n\nDein Norwegisch ist schon gut! Lass uns den ersten Satz mal anschauen. Du hast geschrieben: „I går jeg gikk til butikken og kjøpte en melk.“ Das bedeutet so viel wie „Gestern ging ich zum Laden und kaufte Milch“. \n\n**Im Norwegischen steht das finite Verb im Hauptsatz immer an zweiter Stelle.** Deswegen muss es vor „jeg“ (ich) kommen. Der richtige Satz lautet: „I går gikk jeg til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte Milch).\n\nDer zweite Satz ist schon richtig: „Jeg liker ikke å jobbe på søndag.“ (Ich mag es nicht, am Sonntag zu arbeiten).\n\nVersuch dich, wenn du kannst, an die neue Wortstellung zu gewöhnen. Es ist am Anfang vielleicht etwas schwierig, aber du wirst es schnell lernen!",
  "corrections": [
   {
    "original": "I går jeg gikk til butikken og kjøpte en melk.",
    "corrected": "I går gikk jeg til butikken og kjøpte en melk.",
    "explanation": "Im Norwegischen steht das finite Verb im Hauptsatz an zweiter Stelle. Deshalb muss 'gikk' vor 'jeg' kommen.",
    "category": "word_order_v2",
    "kind": "error"
   }
  ],
  "vocabulary_suggestions": [
   {
    "lemma": "arbeide",
    "pos": "verb",
    "gender": null,
    "meaning_de": "arbeiten",
    "example_no": null
   }
  ],
  "exercise_suggestion": {
   "category": "word_order_v2",
   "description": "Bilde Sätze mit den folgenden Wörtern, achte auf die richtige Wortstellung (V2): 'Jeg', 'å spise', 'eple', 'i dag' (Ich, essen, Apfel, heute)."
  },
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 1
 }
}
```

### gemma3:12b · Tutor: Erklärung auf Englisch · run 2 (5.4 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "ef961013-958c-4070-b3f8-c78f0597ee87",
 "reply": "That's a great question, Mia! \n\n\"En\" and \"ei\" are both indefinite articles in Norwegian, similar to \"a\" or \"an\" in English. They are used before nouns, but they change depending on the gender of the noun. \n\n*   **\"En\"** is used before masculine and neuter nouns. For example, you say “Jeg har **en** bok” (I have a book). The word “bok” (book) is masculine.\n*   **\"Ei\"** is used before feminine nouns. For example, you say “Jeg har **ei** jente” (I have a girl). The word “jente” (girl) is feminine.\n\n**It's important to learn the gender of a noun when you learn it, because you need to use the correct indefinite article.** It's a common mistake for learners!\n\nDo you want to try another example?",
 "structured": {
  "reply": "That's a great question, Mia! \n\n\"En\" and \"ei\" are both indefinite articles in Norwegian, similar to \"a\" or \"an\" in English. They are used before nouns, but they change depending on the gender of the noun. \n\n*   **\"En\"** is used before masculine and neuter nouns. For example, you say “Jeg har **en** bok” (I have a book). The word “bok” (book) is masculine.\n*   **\"Ei\"** is used before feminine nouns. For example, you say “Jeg har **ei** jente” (I have a girl). The word “jente” (girl) is feminine.\n\n**It's important to learn the gender of a noun when you learn it, because you need to use the correct indefinite article.** It's a common mistake for learners!\n\nDo you want to try another example?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0
 }
}
```

### gemma3:12b · Schreiben: Feedback zu eigenem Text · run 2 (6.5 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen, og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var på hytta med familien min.",
   "corrected": "I helgen var jeg på hytta med familien min.",
   "explanation": "Die Satzstellung ist falsch. Im Norwegischen steht das Verb normalerweise an zweiter Stelle im Satz. 'Jeg' (ich) muss nach 'var' (war) kommen.  Denk daran: Satzanfang: Subjekt - Verb - Rest des Satzes.",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste vafler og spilte kort.",
   "corrected": "På søndag spiste vi vafler og spilte kort.",
   "explanation": "Auch hier ist die Satzstellung falsch. 'Vi' (wir) muss nach dem Verb 'spiste' (aßen) kommen.  Die Satzstruktur ist ähnlich wie im Deutschen, aber die Position des Verbs ist wichtig.",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Du hast einen guten Versuch gemacht, Mia! Es ist toll, dass du versuchst, dein Wochenende zu beschreiben.  Achte besonders auf die Satzstellung im Norwegischen. Das Verb kommt normalerweise an zweiter Stelle.  Hier ein Beispiel: 'I går spiste jeg middag.' (Gestern habe ich zu Mittag gegessen.)  Versuche, dir das zu merken, und übe damit!  Mach weiter so!",
 "off_task": false,
 "scores": {
  "spelling": 5,
  "grammar": 2,
  "vocabulary": 4,
  "style": 2,
  "clarity": 4,
  "naturalness": 2
 },
 "uncertainty": null,
 "model": "gemma3:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma3:12b · Wort erklären (Lesen) · run 2 (1.8 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, kuschelig, heimelig",
 "meaning_in_context": "In diesem Satz bedeutet 'koselig' so viel wie 'gemütlich' oder 'behaglich', beschreibt also das Gefühl, das man beim Sitzen am Kamin hat.",
 "forms": [
  "koseligere",
  "koseligst"
 ],
 "uncertainty": null,
 "model": "gemma3:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma3:12b · Lernempfehlung · run 2 (2.0 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Hallo Mia! Da du noch am Anfang stehst, konzentrieren wir uns zunächst auf die Grundlagen. Beginne mit der Lektion 'Hei!', um dich mit den ersten Begrüßungen und Verabschiedungen vertraut zu machen. Achte dabei besonders auf die korrekte Wortstellung im Satz (V2), da du hier bereits Schwierigkeiten hattest. Versuche, einfache Sätze nachzusprechen und zu bilden.  Denke daran, dass du später den Wortschatz erweitern wirst.",
 "focusCategories": [
  "vocabulary",
  "word_order_v2"
 ],
 "suggestedMinutes": 30,
 "source": "ai"
}
```

### gemma3:12b · Rollenspiel: Start + eine Antwort · run 2 (1.8 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "94b4adce-8603-47ab-8b97-8e171feb22a5",
 "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Ein Kaffee und ein Zimtschnecken. Noch etwas?)",
 "structured": {
  "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Ein Kaffee und ein Zimtschnecken. Noch etwas?)",
  "speak": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```

### gemma3:12b · Tutor: Fehler korrigieren (Deutsch) · run 3 (5.6 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "279775aa-9acd-4fbe-a762-3377d38ad0d4",
 "reply": "Hei Mia! \n\nDein Norwegisch ist ein guter Anfang! Lass uns den ersten Satz mal anschauen. Du hast geschrieben: „I går jeg gikk til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte eine Milch). \n\n**Im Norwegischen steht das finite Verb an zweiter Stelle im Satz.** Das bedeutet, dass du „jeg“ (ich) nach „gikk“ (ging) verschieben musst. Der korrigierte Satz lautet: „I går gikk jeg til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte eine Milch).\n\nDein zweiter Satz ist gut, aber du könntest sagen: „Jeg liker ikke å jobbe på søndag.“ (Ich mag es nicht, am Sonntag zu arbeiten). \n\nWie geht es dir?",
 "structured": {
  "reply": "Hei Mia! \n\nDein Norwegisch ist ein guter Anfang! Lass uns den ersten Satz mal anschauen. Du hast geschrieben: „I går jeg gikk til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte eine Milch). \n\n**Im Norwegischen steht das finite Verb an zweiter Stelle im Satz.** Das bedeutet, dass du „jeg“ (ich) nach „gikk“ (ging) verschieben musst. Der korrigierte Satz lautet: „I går gikk jeg til butikken og kjøpte en melk.“ (Gestern ging ich zum Laden und kaufte eine Milch).\n\nDein zweiter Satz ist gut, aber du könntest sagen: „Jeg liker ikke å jobbe på søndag.“ (Ich mag es nicht, am Sonntag zu arbeiten). \n\nWie geht es dir?",
  "corrections": [
   {
    "original": "I går jeg gikk til butikken og kjøpte en melk.",
    "corrected": "I går gikk jeg til butikken og kjøpte en melk.",
    "explanation": "Im Norwegischen steht das finite Verb an zweiter Stelle im Hauptsatz. Daher muss 'jeg' nach 'gikk' verschoben werden.",
    "category": "word_order_v2",
    "kind": "error"
   }
  ],
  "vocabulary_suggestions": [],
  "exercise_suggestion": {
   "category": "word_order_v2",
   "description": "Bilde Sätze mit Zeitangaben (z.B. 'i går', 'i dag', 'på søndag'). Achte darauf, dass das finite Verb an zweiter Stelle steht."
  },
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 1
 }
}
```

### gemma3:12b · Tutor: Erklärung auf Englisch · run 3 (6.0 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "e37e8e56-8c75-4166-95da-86ca4f915f7e",
 "reply": "That's a great question, Mia! It can be tricky at first.\n\nBoth \"en\" and \"ei\" mean \"a\" or \"an\" in Norwegian, but they are used with different grammatical genders. Norwegian nouns have grammatical gender, which means they are classified as either masculine (en-words) or feminine (ei-words). \n\n**The general rule is that most nouns take “en” (like 'en bok' - a book). However, many nouns ending in -e take “ei” (like 'ei jente' - a girl).**\n\nThere aren't always clear rules, and you often just have to learn which gender a noun has. Don't worry too much about it at the beginning – you'll pick it up as you learn more vocabulary! \n\nDo you want to practice identifying 'en' and 'ei' words?",
 "structured": {
  "reply": "That's a great question, Mia! It can be tricky at first.\n\nBoth \"en\" and \"ei\" mean \"a\" or \"an\" in Norwegian, but they are used with different grammatical genders. Norwegian nouns have grammatical gender, which means they are classified as either masculine (en-words) or feminine (ei-words). \n\n**The general rule is that most nouns take “en” (like 'en bok' - a book). However, many nouns ending in -e take “ei” (like 'ei jente' - a girl).**\n\nThere aren't always clear rules, and you often just have to learn which gender a noun has. Don't worry too much about it at the beginning – you'll pick it up as you learn more vocabulary! \n\nDo you want to practice identifying 'en' and 'ei' words?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0
 }
}
```

### gemma3:12b · Schreiben: Feedback zu eigenem Text · run 3 (5.9 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var",
   "corrected": "I helgen var",
   "explanation": "Die Wortstellung ist im Norwegischen wichtig. Nach Präpositionen und Zeitangaben folgt das Subjekt (ich) und dann das Verb (war).",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste",
   "corrected": "På søndag spiste vi",
   "explanation": "Auch hier ist die Wortstellung falsch. Nach Zeitangaben folgt das Verb und dann das Subjekt (wir).",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Hei Mia! Dein Text ist ein guter Anfang! Du hast versucht, über dein Wochenende zu schreiben, und das ist toll. Wir haben gesehen, dass du noch Schwierigkeiten mit der Wortstellung hast, was aber ganz normal ist. Denk daran, dass im Norwegischen nach Zeitangaben und Präpositionen das Verb kommt, und dann das Subjekt. Zum Beispiel: 'På søndag spiste vi vafler.' Versuche, dir das gut einzuprägen. Mach weiter so!",
 "off_task": false,
 "scores": {
  "spelling": 4,
  "grammar": 2,
  "vocabulary": 2,
  "style": 1,
  "clarity": 3,
  "naturalness": 2
 },
 "uncertainty": null,
 "model": "gemma3:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma3:12b · Wort erklären (Lesen) · run 3 (1.8 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, kuschelig, heimelig",
 "meaning_in_context": "In diesem Satz bedeutet 'koselig' so viel wie 'gemütlich' oder 'behaglich', beschreibt also das Gefühl, das man beim Sitzen am Kamin hat.",
 "forms": [
  "koseligere",
  "koseligst"
 ],
 "uncertainty": null,
 "model": "gemma3:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma3:12b · Lernempfehlung · run 3 (2.0 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Da du noch keine Lektionen abgeschlossen hast, konzentriere dich zunächst darauf, die Grundlagen zu legen. Beginne mit der geplanten Lektion 'Hei!', um dich mit grundlegenden Begrüßungen und Verabschiedungen vertraut zu machen. Achte dabei besonders auf den Satzbau (V2), da du hier bereits Schwierigkeiten gezeigt hast. Versuche, einfache Sätze nachzusprechen und zu bilden.  Wiederhole die Sätze aus der Lektion und achte auf die Wortstellung.",
 "focusCategories": [
  "word_order_v2",
  "vocabulary"
 ],
 "suggestedMinutes": 30,
 "source": "ai"
}
```

### gemma3:12b · Rollenspiel: Start + eine Antwort · run 3 (1.5 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "aec64be0-4a61-493a-aef7-e1eee2107f3c",
 "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Ein Kaffee und ein Zimtschnecken. Noch etwas?)",
 "structured": {
  "reply": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?\n\n(Auf Deutsch: Selbstverständlich! Ein Kaffee und ein Zimtschnecken. Noch etwas?)",
  "speak": "Selvfølgelig! En kaffe og en kanelbolle. Noe mer?",
  "corrections": [],
  "vocabulary_suggestions": [],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma3:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```

### gemma4:12b · Tutor: Fehler korrigieren (Deutsch) · run 1 (11.8 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "39939db5-064a-4469-85da-ef62ecaeadee",
 "reply": "Hei, Mia! Schön, dass du direkt loslegst.\n\nDu hast schon sehr gute Ansätze! Ein wichtiger Punkt im Norwegischen ist die **Satzstellung (V2-Regel)**: Das konjugierte Verb muss immer an der zweiten Stelle stehen. Wenn du mit einer Zeitangabe wie „I går“ (Gestern) beginnst, folgt direkt danach das Verb.\n\nEin kleiner Hinweis noch: „Melk“ (Milch) wird im Norwegischen meist ohne Artikel verwendet, da es ein nicht zählbares Nomen ist.\n\nHier sind deine Korrekturen:\n- „I går gikk jeg...“ (Gestern ging ich...)\n- „...kjøpte melk“ (...kaufte Milch)\n\nVersuch es doch noch einmal: Erzähl mir kurz, was du heute machst. Benutze „I dag“ (Heute) am Satzanfang.",
 "structured": {
  "reply": "Hei, Mia! Schön, dass du direkt loslegst.\n\nDu hast schon sehr gute Ansätze! Ein wichtiger Punkt im Norwegischen ist die **Satzstellung (V2-Regel)**: Das konjugierte Verb muss immer an der zweiten Stelle stehen. Wenn du mit einer Zeitangabe wie „I går“ (Gestern) beginnst, folgt direkt danach das Verb.\n\nEin kleiner Hinweis noch: „Melk“ (Milch) wird im Norwegischen meist ohne Artikel verwendet, da es ein nicht zählbares Nomen ist.\n\nHier sind deine Korrekturen:\n- „I går gikk jeg...“ (Gestern ging ich...)\n- „...kjøpte melk“ (...kaufte Milch)\n\nVersuch es doch noch einmal: Erzähl mir kurz, was du heute machst. Benutze „I dag“ (Heute) am Satzanfang.",
  "corrections": [
   {
    "original": "I går jeg gikk",
    "corrected": "I går gikk jeg",
    "explanation": "Im Norwegischen steht das konjugierte Verb immer an zweiter Stelle (V2-Regel). Da 'I går' an Position 1 steht, muss 'gikk' direkt danach folgen.",
    "category": "word_order_v2",
    "kind": "error"
   },
   {
    "original": "en melk",
    "corrected": "melk",
    "explanation": "Milch ist im Norwegischen ein nicht zählbares Nomen und wird normalerweise ohne unbestimmten Artikel verwendet.",
    "category": "gender_article",
    "kind": "style"
   }
  ],
  "vocabulary_suggestions": [
   {
    "lemma": "butikken",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "der Laden / das Geschäft",
    "example_no": "Jeg går til butikken."
   },
   {
    "lemma": "jobbe",
    "pos": "verb",
    "gender": null,
    "meaning_de": "arbeiten",
    "example_no": "Jeg liker å jobbe."
   }
  ],
  "exercise_suggestion": {
   "category": "word_order_v2",
   "description": "Übung zur V2-Regel: Bilde Sätze, die mit einer Zeitangabe beginnen (z.B. 'I dag', 'Nå', 'I
```

### gemma4:12b · Tutor: Erklärung auf Englisch · run 1 (3.9 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "d08ce2e8-d3a7-43e7-b712-70e26b2dba2e",
 "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, nouns have three genders: masculine, feminine, and neuter. The indefinite article (a/an) changes based on the gender of the word:\n\n1. **En** is used for masculine and feminine nouns (e.g., \"en bok\", \"en jente\").\n2. **Et** is used for neuter nouns (e.g., \"et hus\").\n\nRegarding your example: \"en jente\" (a girl) is the standard form in Bokmål. While you might occasionally see \"ei\" in older literature or specific dialects, in modern standard Bokmål, we use **en** for both masculine and feminine nouns.\n\nSo, you would say:\n- \"Jeg har en bok\" (I have a book) - Correct!\n- \"Jeg har en jente\" (I have a girl) - This is the standard way to say it.",
 "structured": {
  "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, nouns have three genders: masculine, feminine, and neuter. The indefinite article (a/an) changes based on the gender of the word:\n\n1. **En** is used for masculine and feminine nouns (e.g., \"en bok\", \"en jente\").\n2. **Et** is used for neuter nouns (e.g., \"et hus\").\n\nRegarding your example: \"en jente\" (a girl) is the standard form in Bokmål. While you might occasionally see \"ei\" in older literature or specific dialects, in modern standard Bokmål, we use **en** for both masculine and feminine nouns.\n\nSo, you would say:\n- \"Jeg har en bok\" (I have a book) - Correct!\n- \"Jeg har en jente\" (I have a girl) - This is the standard way to say it.",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "jente",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "Mädchen",
    "example_no": "En jente spiller fotball."
   },
   {
    "lemma": "bok",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "Buch",
    "example_no": "Jeg leser en bok."
   }
  ],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0
 }
}
```

### gemma4:12b · Schreiben: Feedback zu eigenem Text · run 1 (3.6 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var",
   "corrected": "I helgen var jeg",
   "explanation": "Wenn ein Satz mit einer Zeitangabe (wie 'I helgen') beginnt, muss das Verb an die zweite Position rücken. Das Subjekt folgt danach.",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste",
   "corrected": "På søndag spiste vi",
   "explanation": "Auch hier gilt die Regel der Inversion: Die Zeitangabe steht an Position 1, das Verb 'spiste' an Position 2 und das Subjekt 'vi' folgt danach.",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Sehr gut gemacht, Mia! Du hast die Wörter für 'Hütte', 'Wald' und 'Waffeln' schon richtig verwendet. Dein wichtigster Fokus für den Anfang sollte die Satzstellung sein: Das Verb steht im Norwegischen fast immer an der zweiten Stelle im Hauptsatz. Wenn du mit einer Zeitangabe beginnst, 'schiebt' das Verb nach vorne. Weiter so!",
 "off_task": false,
 "scores": {
  "spelling": 5,
  "grammar": 3,
  "vocabulary": 5,
  "style": 4,
  "clarity": 5,
  "naturalness": 4
 },
 "uncertainty": null,
 "model": "gemma4:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma4:12b · Wort erklären (Lesen) · run 1 (0.9 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, behaglich, nett",
 "meaning_in_context": "gemütlich / behaglich (im Sinne von einer angenehmen Atmosphäre)",
 "forms": [
  "koselig",
  "koselige",
  "koseligst"
 ],
 "uncertainty": null,
 "model": "gemma4:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma4:12b · Lernempfehlung · run 1 (1.2 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Hallo Mia! Da du ganz am Anfang stehst, sollten wir mit der ersten Lektion 'Hei!' beginnen, um die Grundlagen der Begrüßung und das Vorstellen zu lernen. Gleichzeitig ist es wichtig, die Regel der Verbposition (V2) zu festigen, da dies eine zentrale Struktur im Norwegischen ist. Wir konzentrieren uns zunächst auf die Basisformate.",
 "focusCategories": [
  "vocabulary",
  "word_order_v2",
  "other"
 ],
 "suggestedMinutes": 30,
 "source": "ai"
}
```

### gemma4:12b · Rollenspiel: Start + eine Antwort · run 1 (1.7 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "6082b8fb-02e1-4003-b8a5-c74711eba410",
 "reply": "Kommer det? Det blir en kaffe og en kanelbolle.\n\n(Auf Deutsch: Kommt das? Das macht einen Kaffee und ein Zimtbrötchen.)",
 "structured": {
  "reply": "Kommer det? Det blir en kaffe og en kanelbolle.\n\n(Auf Deutsch: Kommt das? Das macht einen Kaffee und ein Zimtbrötchen.)",
  "speak": "Kommer det? Det blir en kaffe og en kanelbolle.",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "kanelbolle",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "Zimtbrötchen",
    "example_no": "Jeg kjøper en kanelbolle."
   },
   {
    "lemma": "kommer",
    "pos": "verb",
    "gender": null,
    "meaning_de": "kommt (im Sinne von 'bestellt/beauftragt')",
    "example_no": "Kommer det?"
   }
  ],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```

### gemma4:12b · Tutor: Fehler korrigieren (Deutsch) · run 2 (5.2 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "fe25f33b-3dcb-4b8c-8840-4dfbedc6596a",
 "reply": "Hei, Mia! Schön, dass du dich meldest.\n\nDu hast schon sehr gute Sätze gebildet! Ein wichtiger Punkt in der norwegischen Grammatik ist die **Satzstellung (V2-Regel)**. Das konjugierte Verb muss im Hauptsatz immer an der zweiten Stelle stehen. Wenn du mit einer Zeitangabe wie „I går“ (Gestern) beginnst, folgt direkt danach das Verb.\n\nAnstatt „I går jeg gikk“ sagt man also: „I går **gikk** jeg“ (Gestern ging ich).\n\nEin kleiner Hinweis noch: Milch („melk“) wird im Norwegischen normalerweise ohne Artikel verwendet, wenn man allgemein davon spricht. Man sagt einfach „kjøpte melk“.\n\nLass uns weitermachen! Möchtest du versuchen, einen Satz mit einer anderen Zeitangabe zu bilden, zum Beispiel mit „I dag“ (Heute)?",
 "structured": {
  "reply": "Hei, Mia! Schön, dass du dich meldest.\n\nDu hast schon sehr gute Sätze gebildet! Ein wichtiger Punkt in der norwegischen Grammatik ist die **Satzstellung (V2-Regel)**. Das konjugierte Verb muss im Hauptsatz immer an der zweiten Stelle stehen. Wenn du mit einer Zeitangabe wie „I går“ (Gestern) beginnst, folgt direkt danach das Verb.\n\nAnstatt „I går jeg gikk“ sagt man also: „I går **gikk** jeg“ (Gestern ging ich).\n\nEin kleiner Hinweis noch: Milch („melk“) wird im Norwegischen normalerweise ohne Artikel verwendet, wenn man allgemein davon spricht. Man sagt einfach „kjøpte melk“.\n\nLass uns weitermachen! Möchtest du versuchen, einen Satz mit einer anderen Zeitangabe zu bilden, zum Beispiel mit „I dag“ (Heute)?",
  "corrections": [
   {
    "original": "I går jeg gikk",
    "corrected": "I går gikk jeg",
    "explanation": "Im Norwegischen steht das Verb im Hauptsatz immer an zweiter Stelle (V2-Regel). Wenn der Satz mit einer Zeitangabe beginnt, folgt das Verb direkt danach.",
    "category": "word_order_v2",
    "kind": "error"
   },
   {
    "original": "en melk",
    "corrected": "melk",
    "explanation": "Milch ist im Norwegischen ein nicht zählbares Substantiv und wird in diesem Kontext normalerweise ohne unbestimmten Artikel verwendet.",
    "category": "vocabulary",
    "kind": "style"
   }
  ],
  "vocabulary_suggestions": [
   {
    "lemma": "butikken",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "der Laden / das Geschäft",
    "example_no": "Jeg går til butikken."
   },
   {
    "lemma": "kjøpte",
    "pos": "verb",
    "gender": null,
    "meaning_de": "kaufte",
    "example_no": "Jeg kjøpte melk."
   }
  ],
  "exercise_suggest
```

### gemma4:12b · Tutor: Erklärung auf Englisch · run 2 (3.7 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "39452e29-4e57-4f13-be6b-5811589c5fac",
 "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, nouns have three genders: masculine, feminine, and neuter. \n- **En** is the indefinite article for masculine and feminine nouns (e.g., *en mann*, *en kvinne*).\n- **Ei** is a variant of 'en' specifically used for feminine nouns. \n\nIn modern Bokmål, **en** is the most common form for both masculine and feminine nouns. However, you will still see **ei** used in many contexts, especially in literature or in certain regions. \n\nFor your goal of working in Norway, you can safely use **en** for almost everything, but knowing that **ei** exists for feminine nouns (like *ei jente*) is very helpful for understanding what you read!",
 "structured": {
  "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, nouns have three genders: masculine, feminine, and neuter. \n- **En** is the indefinite article for masculine and feminine nouns (e.g., *en mann*, *en kvinne*).\n- **Ei** is a variant of 'en' specifically used for feminine nouns. \n\nIn modern Bokmål, **en** is the most common form for both masculine and feminine nouns. However, you will still see **ei** used in many contexts, especially in literature or in certain regions. \n\nFor your goal of working in Norway, you can safely use **en** for almost everything, but knowing that **ei** exists for feminine nouns (like *ei jente*) is very helpful for understanding what you read!",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "jente",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "Mädchen",
    "example_no": "Ei jente / En jente"
   },
   {
    "lemma": "bok",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "Buch",
    "example_no": "En bok"
   }
  ],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0
 }
}
```

### gemma4:12b · Schreiben: Feedback zu eigenem Text · run 2 (4.0 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var",
   "corrected": "I helgen var jeg",
   "explanation": "Im Norwegischen steht das Verb an der zweiten Position im Satz. Wenn eine Zeitangabe (I helgen) an Position 1 steht, muss das Verb direkt danach folgen.",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste",
   "corrected": "På søndag spiste vi",
   "explanation": "Auch hier gilt die V2-Regel: Nach der Zeitangabe 'På søndag' muss das Verb 'spiste' an die zweite Stelle rücken.",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Hallo Mia! Das ist ein sehr guter Anfang für deine erste Übung. Du hast bereits wichtige Wörter wie 'hytta', 'skogen' und 'vafler' verwendet. Dein Hauptproblem ist aktuell die Wortstellung (V2-Regel): Wenn du einen Satz mit einer Zeitangabe beginnst (z.B. 'I helgen' oder 'På søndag'), muss das Verb direkt danach kommen. Das ist eine der wichtigsten Regeln im Norwegischen! Ansonsten ist dein Text sehr gut verständlich.",
 "off_task": false,
 "scores": {
  "spelling": 5,
  "grammar": 3,
  "vocabulary": 4,
  "style": 4,
  "clarity": 5,
  "naturalness": 4
 },
 "uncertainty": null,
 "model": "gemma4:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma4:12b · Wort erklären (Lesen) · run 2 (0.9 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, behaglich, nett",
 "meaning_in_context": "gemütlich / behaglich (im Sinne von einer angenehmen Atmosphäre)",
 "forms": [
  "koselig",
  "koselige",
  "koseligste"
 ],
 "uncertainty": null,
 "model": "gemma4:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma4:12b · Lernempfehlung · run 2 (1.1 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Hallo Mia! Da du ganz am Anfang stehst, sollten wir mit der nächsten Lektion beginnen, um die Grundlagen der Begrüßung und das Vorstellen zu lernen. Gleichzeitig ist es wichtig, die Satzstruktur (Verb an zweiter Stelle) von Anfang an zu festigen, da dies eine zentrale Regel im Norwegischen ist.",
 "focusCategories": [
  "vocabulary",
  "word_order_v2",
  "question"
 ],
 "suggestedMinutes": 30,
 "source": "ai"
}
```

### gemma4:12b · Rollenspiel: Start + eine Antwort · run 2 (1.6 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "aa5b11e1-8a57-4546-993a-01e346222881",
 "reply": "Vær så god! Vil du ha kaffen din med melk eller sukker?\n\n(Auf Deutsch: Gerne! Möchtest du deinen Kaffee mit Milch oder Zucker?)",
 "structured": {
  "reply": "Vær så god! Vil du ha kaffen din med melk eller sukker?\n\n(Auf Deutsch: Gerne! Möchtest du deinen Kaffee mit Milch oder Zucker?)",
  "speak": "Vær så god! Vil du ha kaffen din med melk eller sukker?",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "kanelbolle",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "Zimtrolle",
    "example_no": "Jeg kjøper en kanelbolle."
   },
   {
    "lemma": "sukker",
    "pos": "subst",
    "gender": "n",
    "meaning_de": "Zucker",
    "example_no": "Vil du ha sukker i kaffen?"
   }
  ],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```

### gemma4:12b · Tutor: Fehler korrigieren (Deutsch) · run 3 (4.2 s)

Prüfungen: Du-Form ok; V2-Fehler („I går gikk jeg“) erkannt

```json
{
 "messageId": "cef34e7b-0069-4917-994b-5820b39684ab",
 "reply": "Hallo Mia!\n\nDas ist ein sehr guter Anfang. Du hast schon wichtige Wörter wie „butikken“ (das Geschäft) und „jobbe“ (arbeiten) verwendet.\n\nEin wichtiger Punkt in der norwegischen Grammatik ist die **Satzstellung**. Im Hauptsatz steht das konjugierte Verb immer an der **zweiten Stelle**. Wenn du also mit einer Zeitangabe wie „I går“ (gestern) beginnst, muss das Verb direkt danach kommen.\n\nAußerdem sagt man im Norwegischen meistens einfach „kjøpte melk“ ohne den unbestimmten Artikel „en“.\n\nVersuch es doch mal noch einmal mit der richtigen Wortstellung!",
 "structured": {
  "reply": "Hallo Mia!\n\nDas ist ein sehr guter Anfang. Du hast schon wichtige Wörter wie „butikken“ (das Geschäft) und „jobbe“ (arbeiten) verwendet.\n\nEin wichtiger Punkt in der norwegischen Grammatik ist die **Satzstellung**. Im Hauptsatz steht das konjugierte Verb immer an der **zweiten Stelle**. Wenn du also mit einer Zeitangabe wie „I går“ (gestern) beginnst, muss das Verb direkt danach kommen.\n\nAußerdem sagt man im Norwegischen meistens einfach „kjøpte melk“ ohne den unbestimmten Artikel „en“.\n\nVersuch es doch mal noch einmal mit der richtigen Wortstellung!",
  "corrections": [
   {
    "original": "I går jeg gikk",
    "corrected": "I går gikk jeg",
    "explanation": "Im Norwegischen steht das Verb im Hauptsatz immer an der zweiten Position. Wenn der Satz mit einer Zeitangabe beginnt, folgt das Verb direkt danach.",
    "category": "word_order_v2",
    "kind": "error"
   },
   {
    "original": "en melk",
    "corrected": "melk",
    "explanation": "Das Wort „melk“ wird im Norwegischen normalerweise ohne Artikel verwendet, da es als unzählbares Substantiv gilt.",
    "category": "other",
    "kind": "style"
   }
  ],
  "vocabulary_suggestions": [
   {
    "lemma": "butikken",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "das Geschäft / der Laden",
    "example_no": "Jeg går til butikken."
   },
   {
    "lemma": "jobbe",
    "pos": "verb",
    "gender": null,
    "meaning_de": "arbeiten",
    "example_no": "Jeg liker å jobbe."
   }
  ],
  "exercise_suggestion": {
   "category": "word_order_v2",
   "description": "Übungen zur Satzstellung, bei denen Zeitangaben am Satzanfang stehen."
  },
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 1
 }
}
```

### gemma4:12b · Tutor: Erklärung auf Englisch · run 3 (3.4 s)

Prüfungen: Du-Form ok; Englische Erklärung vorhanden

```json
{
 "messageId": "46f08e20-810c-41f9-ab58-cbcc396577ca",
 "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, the indefinite article (a/an) changes based on the gender of the noun. \n\n1. **En** is used for masculine and neuter nouns. For example: \"en bok\" (a book) or \"en mann\" (a man).\n2. **Ei** is used for feminine nouns. For example: \"ei jente\" (a girl) or \"ei bil\" (a car).\n\nIt is important to note that in modern spoken Norwegian, many people use \"en\" for everything, but in written Bokmål, using \"ei\" for feminine nouns is the standard way to show gender.\n\n**Keep in mind:** You can also use \"en\" for feminine words in many contexts, and it is not considered a mistake in Bokmål. However, learning \"ei\" helps you understand the underlying grammar better!",
 "structured": {
  "reply": "Hello Mia! That is a great question to start with.\n\nIn Norwegian, the indefinite article (a/an) changes based on the gender of the noun. \n\n1. **En** is used for masculine and neuter nouns. For example: \"en bok\" (a book) or \"en mann\" (a man).\n2. **Ei** is used for feminine nouns. For example: \"ei jente\" (a girl) or \"ei bil\" (a car).\n\nIt is important to note that in modern spoken Norwegian, many people use \"en\" for everything, but in written Bokmål, using \"ei\" for feminine nouns is the standard way to show gender.\n\n**Keep in mind:** You can also use \"en\" for feminine words in many contexts, and it is not considered a mistake in Bokmål. However, learning \"ei\" helps you understand the underlying grammar better!",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "jente",
    "pos": "subst",
    "gender": "f",
    "meaning_de": "Mädchen",
    "example_no": "Ei jente spiller fotball."
   },
   {
    "lemma": "bok",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "Buch",
    "example_no": "Jeg har en bok."
   }
  ],
  "exercise_suggestion": {
   "category": "gender_article",
   "description": "Provide a list of nouns (e.g., bil, hus, stol, kvinne) and ask Mia to put the correct article (en/ei) in front of each."
  },
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0
 }
}
```

### gemma4:12b · Schreiben: Feedback zu eigenem Text · run 3 (4.1 s)

Prüfungen: Du-Form ok; 2 Korrekturen

```json
{
 "corrected_text": "I helgen var jeg på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag spiste vi vafler og spilte kort.",
 "changes": [
  {
   "original": "I helgen jeg var",
   "corrected": "I helgen var jeg",
   "explanation": "Wenn ein Satz mit einer Zeitangabe (I helgen) beginnt, muss das Verb (var) an die zweite Position rücken. Das Subjekt (jeg) folgt danach.",
   "category": "word_order_v2",
   "kind": "error"
  },
  {
   "original": "På søndag vi spiste",
   "corrected": "På søndag spiste vi",
   "explanation": "Auch hier gilt die Regel: Die Zeitangabe steht an Position 1, das Verb (spiste) an Position 2 und das Subjekt (vi) an Position 3.",
   "category": "word_order_v2",
   "kind": "error"
  }
 ],
 "overall_feedback": "Sehr gut gemacht, Mia! Du hast die Vergangenheitsformen (var, gikk, spiste) bereits richtig angewendet. Dein wichtigster Lernpunkt hier ist die Satzstellung bei Zeitangaben: Das Verb möchte immer an die zweite Stelle im Satz. Wenn du mit 'I helgen' oder 'På søndag' beginnst, muss das Verb sofort danach kommen. Ansonsten ist dein Text sehr natürlich und gut verständlich!",
 "off_task": false,
 "scores": {
  "spelling": 5,
  "grammar": 3,
  "vocabulary": 5,
  "style": 4,
  "clarity": 5,
  "naturalness": 4
 },
 "uncertainty": null,
 "model": "gemma4:12b",
 "loggedErrors": 2,
 "label": "KI-Bewertung – kann sich irren."
}
```

### gemma4:12b · Wort erklären (Lesen) · run 3 (0.9 s)

Prüfungen: Du-Form ok

```json
{
 "lemma": "koselig",
 "pos": "adj",
 "gender": null,
 "meaning_de": "gemütlich, behaglich, nett",
 "meaning_in_context": "gemütlich / behaglich (im Sinne von einer angenehmen Atmosphäre)",
 "forms": [
  "koselig",
  "koselige",
  "koseligste"
 ],
 "uncertainty": null,
 "model": "gemma4:12b",
 "label": "KI-Erklärung – kann sich irren."
}
```

### gemma4:12b · Lernempfehlung · run 3 (1.2 s)

Prüfungen: Du-Form ok

```json
{
 "text": "Hallo Mia! Da du ganz am Anfang stehst, solltest du dich zuerst auf die Begrüßungsformeln und das Vorstellen konzentrieren. Gleichzeitig ist es wichtig, die Regel des Verbs an zweiter Stelle (V2) zu verinnerlichen, da dies eine zentrale Basis für den norwegischen Satzbau ist.",
 "focusCategories": [
  "word_order_v2",
  "vocabulary",
  "question"
 ],
 "suggestedMinutes": 30,
 "source": "ai"
}
```

### gemma4:12b · Rollenspiel: Start + eine Antwort · run 3 (1.4 s)

Prüfungen: Du-Form ok

```json
{
 "messageId": "ec007fee-563c-4e73-9646-f63b20396942",
 "reply": "Det får du. Vil du ha kaffen med melk eller sukker?\n\n(Auf Deutsch: Das bekommst du. Möchtest du den Kaffee mit Milch oder Zucker?)",
 "structured": {
  "reply": "Det får du. Vil du ha kaffen med melk eller sukker?\n\n(Auf Deutsch: Das bekommst du. Möchtest du den Kaffee mit Milch oder Zucker?)",
  "speak": "Det får du. Vil du ha kaffen med melk eller sukker?",
  "corrections": [],
  "vocabulary_suggestions": [
   {
    "lemma": "melk",
    "pos": "subst",
    "gender": "m",
    "meaning_de": "Milch",
    "example_no": "Jeg vil ha kaffe med melk."
   },
   {
    "lemma": "sukker",
    "pos": "subst",
    "gender": "n",
    "meaning_de": "Zucker",
    "example_no": "Vil du ha sukker i kaffen?"
   }
  ],
  "exercise_suggestion": null,
  "uncertainty": null,
  "model": "gemma4:12b",
  "loggedErrors": 0,
  "scenario": true
 }
}
```
