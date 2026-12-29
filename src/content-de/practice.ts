/** Listening dialogues, speaking sets, speaking scenarios, guided dialogues and writing tasks of the German course. */
import { loc, T } from '../course/text.ts';
import type { Level } from '../domain/exercise-schema.ts';
import { exercises, type RawExercise } from '../content/builders.ts';
import type { GuidedDialogue } from '../content/dialogues.ts';
import type { ListeningItem } from '../content/listening.ts';
import type { SpeakingScenario, SpeakingSet } from '../content/speaking.ts';
import type { WritingModel } from '../content/writing.ts';
import { WORLDS } from './culture.ts';
import { ContentError, dual, exercise, split } from './dsl.ts';

const skill = (kind: 'listen' | 'speak', l: Level): string => `${kind}.${l === 'A0' || l === 'A1' ? 'basic' : l === 'A2' ? 'everyday' : l === 'B1' ? 'social' : 'work'}`;
const rows = (s: string): string[] => s.split('\n').map((x) => x.trim()).filter(Boolean);
const eq = (s: string): [string, string] => {
  const i = split(s, '=');
  if (i.length < 2) throw new ContentError(`„=“ fehlt: ${s.slice(0, 100)}`);
  return [i[0]!, i.slice(1).join('=')];
};

// ───────────── listening ─────────────
//  @ id | level | title | {topic} | {situation}      - Name: Satz = {translation}      mc: … (right option first)      d: Satz = {translation}
const LISTENING = String.raw`
@ h-a0-01 | A0 | Hallo, wie geht's? | {Greetings|Hilsener} | {Two people meet in the stairwell.|To personer møtes i trappa.}
- Petra: Guten Morgen, Herr Lang! Wie geht es Ihnen? = {Good morning, Mr Lang! How are you?|God morgen, herr Lang! Hvordan har De det?}
- Dieter: Guten Morgen! Sehr gut, danke. Und Ihnen? = {Good morning! Very well, thank you. And you?|God morgen! Veldig bra, takk. Og De?}
- Petra: Es geht. Ich bin müde. = {So-so. I’m tired.|Sånn passe. Jeg er trøtt.}
- Dieter: Oh! Dann trinken Sie einen Kaffee! = {Oh! Then have a coffee!|Å! Da må De ta en kaffe!}
- Petra: Gute Idee. Auf Wiedersehen! = {Good idea. Goodbye!|God idé. På gjensyn!}
mc: {How is Petra?|Hvordan har Petra det?} = {She is tired.|Hun er trøtt.} ; {She is very well.|Hun har det veldig bra.} ; {She is ill.|Hun er syk.}
mc: {Do they say du or Sie?|Sier de du eller Sie?} = Sie ; du ; {both|begge deler} :: „Wie geht es Ihnen?“
d: Wie geht es Ihnen? = {How are you? (formal)|Hvordan har De det?}
@ h-a0-02 | A0 | Meine Nummer | {Numbers|Tall} | {Tim asks Mia for her phone number.|Tim spør Mia om telefonnummeret.}
- Tim: Wie ist deine Telefonnummer? = {What’s your phone number?|Hva er telefonnummeret ditt?}
- Mia: Null eins sieben fünf, acht vier zwei, neun sechs. = {Zero one seven five, eight four two, nine six.|Null én sju fem, åtte fire to, ni seks.}
- Tim: Acht vier zwei, neun sechs? = {Eight four two, nine six?|Åtte fire to, ni seks?}
- Mia: Ja, genau! = {Yes, exactly!|Ja, nettopp!}
- Tim: Danke! Bis bald! = {Thanks! See you soon!|Takk! Vi ses snart!}
mc: {What are the last two digits?|Hva er de to siste sifrene?} = 9 6 ; 6 9 ; 8 4 ; 7 5
mc: {What does „genau“ mean here?|Hva betyr „genau“ her?} = {exactly|nettopp} ; {no|nei} ; {again|en gang til}
d: Wie ist deine Telefonnummer? = {What’s your phone number?|Hva er telefonnummeret ditt?}
@ h-a1-01 | A1 | Im Café | {Ordering|Bestille} | {A couple orders in a café.|Et par bestiller på kafé.}
- Kellnerin: Guten Tag, was möchten Sie? = {Hello, what would you like?|God dag, hva vil dere ha?}
- Jonas: Ich hätte gern einen Cappuccino. = {I’d like a cappuccino.|Jeg vil gjerne ha en cappuccino.}
- Lena: Und ich nehme einen Tee mit Zitrone. = {And I’ll have a tea with lemon.|Og jeg tar te med sitron.}
- Kellnerin: Möchten Sie auch Kuchen? Der Käsekuchen ist ganz frisch. = {Would you like some cake too? The cheesecake is very fresh.|Vil dere ha kake også? Ostekaka er helt fersk.}
- Jonas: Für mich ein Stück, bitte. = {A piece for me, please.|Et stykke til meg, takk.}
- Lena: Für mich nicht, danke. = {Not for me, thank you.|Ikke til meg, takk.}
- Kellnerin: Kommt sofort! = {Coming right up!|Kommer straks!}
mc: {What does Lena drink?|Hva drikker Lena?} = {tea with lemon|te med sitron} ; {cappuccino|cappuccino} ; {tea with milk|te med melk}
mc: {Who eats cake?|Hvem spiser kake?} = Jonas ; Lena ; {both|begge} ; {nobody|ingen}
d: Ich hätte gern einen Cappuccino. = {I’d like a cappuccino.|Jeg vil gjerne ha en cappuccino.}
@ h-a1-02 | A1 | Wie komme ich zum Bahnhof? | {Directions|Veibeskrivelse} | {A man asks for the way.|En mann spør om veien.}
- Ahmed: Entschuldigung, wie komme ich zum Bahnhof? = {Excuse me, how do I get to the station?|Unnskyld, hvordan kommer jeg til stasjonen?}
- Helga: Gehen Sie geradeaus und dann die zweite Straße rechts. = {Go straight on and then take the second street on the right.|Gå rett fram og så den andre gata til høyre.}
- Ahmed: Die zweite rechts. Ist es weit? = {The second on the right. Is it far?|Den andre til høyre. Er det langt?}
- Helga: Nein, nur fünf Minuten zu Fuß. = {No, only five minutes on foot.|Nei, bare fem minutter til fots.}
- Ahmed: Vielen Dank! Mein Zug fährt in zehn Minuten. = {Thank you very much! My train leaves in ten minutes.|Tusen takk! Toget mitt går om ti minutter.}
- Helga: Dann schnell! = {Then hurry!|Da må du skynde deg!}
mc: {Where is the station?|Hvor er stasjonen?} = {second street on the right|andre gate til høyre} ; {second street on the left|andre gate til venstre} ; {first street on the right|første gate til høyre}
mc: {Can Ahmed catch his train?|Rekker Ahmed toget?} = {Yes, if he hurries.|Ja, hvis han skynder seg.} ; {No, it has left.|Nei, det har gått.} ; {He goes by bus.|Han tar bussen.}
d: Wie komme ich zum Bahnhof? = {How do I get to the station?|Hvordan kommer jeg til stasjonen?}
@ h-a1-03 | A1 | Der Termin | {Appointments|Avtaler} | {A phone call to the hairdresser.|En telefonsamtale med frisøren.}
- Nicole: Salon Schön, guten Tag! = {Salon Schön, hello!|Salong Schön, god dag!}
- Stefan: Guten Tag, ich hätte gern einen Termin am Donnerstag. = {Hello, I’d like an appointment on Thursday.|God dag, jeg vil gjerne ha en time på torsdag.}
- Nicole: Am Donnerstag ist leider alles voll. Geht es am Freitag um halb elf? = {Unfortunately Thursday is fully booked. Is Friday at half past ten OK?|På torsdag er det dessverre fullt. Passer det på fredag klokka halv elleve?}
- Stefan: Da arbeite ich. Haben Sie am Samstag etwas frei? = {I’m working then. Do you have something free on Saturday?|Da jobber jeg. Har dere noe ledig på lørdag?}
- Nicole: Ja, um Viertel nach neun. = {Yes, at a quarter past nine.|Ja, klokka kvart over ni.}
- Stefan: Perfekt, das nehme ich. = {Perfect, I’ll take that.|Perfekt, den tar jeg.}
mc: {When is the appointment?|Når er timen?} = {Saturday, 9:15|lørdag 9.15} ; {Friday, 10:30|fredag 10.30} ; {Thursday, 9:15|torsdag 9.15} ; {Saturday, 8:45|lørdag 8.45}
mc: {„Halb elf“ is …|„Halb elf“ er …} = 10:30 ; 11:30 ; 11:00
d: Haben Sie am Samstag etwas frei? = {Do you have something free on Saturday?|Har dere noe ledig på lørdag?}
@ h-a2-01 | A2 | Die Besichtigung | {Housing|Bolig} | {Two people look at a flat.|To personer ser på en leilighet.}
- Frau Berger: Kommen Sie herein! Das hier ist das Wohnzimmer. = {Come in! This is the living room.|Kom inn! Her er stua.}
- Karim: Schön hell! Wie groß ist die Wohnung? = {Nice and bright! How big is the flat?|Så lyst og fint! Hvor stor er leiligheten?}
- Frau Berger: Fünfundsechzig Quadratmeter, drei Zimmer. = {Sixty-five square metres, three rooms.|Sekstifem kvadratmeter, tre rom.}
- Karim: Und wie hoch sind die Nebenkosten? = {And how much are the additional costs?|Og hvor høye er tilleggskostnadene?}
- Frau Berger: Hundertfünfzig Euro, mit Heizung, aber ohne Strom. = {A hundred and fifty euros, with heating but without electricity.|Hundre og femti euro, med oppvarming, men uten strøm.}
- Karim: Darf ich einen Hund haben? = {Am I allowed to have a dog?|Har jeg lov til å ha hund?}
- Frau Berger: Einen kleinen, ja. Aber keine drei! = {A small one, yes. But not three!|En liten, ja. Men ikke tre!}
mc: Was ist in den Nebenkosten enthalten? = die Heizung ; der Strom ; das Internet
mc: Darf Karim einen Hund haben? = Ja, einen kleinen. ; Nein. ; Ja, drei.
d: Wie hoch sind die Nebenkosten? = {How much are the additional costs?|Hvor høye er tilleggskostnadene?}
@ h-a2-02 | A2 | Durchsage am Bahnhof | {Transport|Transport} | {An announcement and a conversation on the platform.|En beskjed over høyttaleren og en samtale på plattformen.}
- Ansage: Der Regionalexpress nach Nürnberg hat heute fünfundzwanzig Minuten Verspätung. = {The regional express to Nuremberg is twenty-five minutes late today.|Regionaltoget til Nürnberg er tjuefem minutter forsinket i dag.}
- Ulrike: Nicht schon wieder! Dann verpassen wir den Anschluss. = {Not again! Then we’ll miss our connection.|Ikke nå igjen! Da mister vi det neste toget.}
- Florian: Wir können auch den Bus nehmen. Der fährt in fünf Minuten. = {We can also take the bus. It leaves in five minutes.|Vi kan også ta bussen. Den går om fem minutter.}
- Ulrike: Gilt unsere Fahrkarte im Bus? = {Is our ticket valid on the bus?|Gjelder billetten vår på bussen?}
- Florian: Ja, mit dem Deutschlandticket schon. = {Yes, with the Deutschlandticket it is.|Ja, med Deutschlandticket gjør den det.}
- Ulrike: Gut, dann los! Wo ist die Haltestelle? = {Good, let’s go! Where’s the stop?|Fint, da går vi! Hvor er holdeplassen?}
mc: Warum nehmen sie den Bus? = Der Zug hat Verspätung. ; Der Bus ist billiger. ; Sie haben keine Fahrkarte.
mc: Wie viele Minuten Verspätung hat der Zug? = 25 ; 5 ; 20 ; 52
d: Dann verpassen wir den Anschluss. = {Then we’ll miss our connection.|Da mister vi det neste toget.}
@ h-a2-03 | A2 | Beim Arzt anrufen | {Health|Helse} | {Mrs Yılmaz calls the doctor’s practice.|Fru Yılmaz ringer legekontoret.}
- Praxis: Praxis Doktor Sommer, mein Name ist Vogt. = {Doctor Sommer’s practice, my name is Vogt.|Doktor Sommers legekontor, mitt navn er Vogt.}
- Frau Yılmaz: Guten Morgen. Mein Sohn hat seit gestern hohes Fieber. = {Good morning. My son has had a high temperature since yesterday.|God morgen. Sønnen min har hatt høy feber siden i går.}
- Praxis: Wie alt ist er? Und hat er noch andere Beschwerden? = {How old is he? And does he have any other symptoms?|Hvor gammel er han? Og har han andre plager?}
- Frau Yılmaz: Er ist vier. Er hat Ohrenschmerzen und isst nichts. = {He’s four. He has earache and isn’t eating anything.|Han er fire. Han har vondt i øret og spiser ingenting.}
- Praxis: Kommen Sie um elf vorbei. Bringen Sie bitte die Versichertenkarte mit. = {Come by at eleven. Please bring the insurance card.|Kom innom klokka elleve. Ta med forsikringskortet.}
mc: Was tut dem Kind weh? = die Ohren ; der Hals ; der Bauch
mc: Was soll die Mutter mitbringen? = die Versichertenkarte ; ein Rezept ; den Impfpass ; nichts
d: Mein Sohn hat seit gestern Fieber. = {My son has had a temperature since yesterday.|Sønnen min har hatt feber siden i går.}
@ h-b1-01 | B1 | Der Konflikt im Büro | {Work|Arbeid} | {Two colleagues talk about holidays.|To kolleger snakker om ferie.}
- Sandra: Martin, hast du kurz Zeit? Es geht um den Urlaubsplan. = {Martin, do you have a moment? It’s about the holiday schedule.|Martin, har du et øyeblikk? Det gjelder ferieplanen.}
- Martin: Klar, was gibt's? = {Sure, what’s up?|Klart, hva er det?}
- Sandra: Du hast dich für die ersten zwei Augustwochen eingetragen. Da wollte ich auch weg, weil dann die Kita geschlossen ist. = {You’ve put yourself down for the first two weeks of August. I wanted to go away then too, because the nursery is closed.|Du har ført deg opp på de to første ukene i august. Da ville jeg også ha fri, for da er barnehagen stengt.}
- Martin: Oh, das wusste ich nicht. Wir haben allerdings schon gebucht. = {Oh, I didn’t know that. But we’ve already booked.|Å, det visste jeg ikke. Men vi har allerede bestilt.}
- Sandra: Könntest du vielleicht die zweite Woche verschieben? = {Could you perhaps move the second week?|Kunne du kanskje flytte den andre uka?}
- Martin: Die erste ist fest, aber die zweite wollte ich sowieso zu Hause verbringen. Die kannst du haben. = {The first is fixed, but I wanted to spend the second at home anyway. You can have it.|Den første er bestemt, men den andre ville jeg uansett være hjemme. Den kan du få.}
- Sandra: Das wäre super! Für die erste frage ich meine Eltern. = {That would be great! For the first I’ll ask my parents.|Det hadde vært supert! For den første spør jeg foreldrene mine.}
mc: Warum braucht Sandra im August frei? = Die Kita ist geschlossen. ; Sie hat schon gebucht. ; Ihre Eltern kommen.
mc: Was ist das Ergebnis? = Sandra bekommt die zweite Woche. ; Martin sagt seinen Urlaub ab. ; Sandra bekommt beide Wochen. ; Sie finden keine Lösung.
d: Könntest du die zweite Woche verschieben? = {Could you move the second week?|Kunne du flytte den andre uka?}
@ h-b1-02 | B1 | Im Radio: Der Rekord | {Media|Medier} | {A report on local radio.|Et innslag på lokalradioen.}
- Moderatorin: Und nun zu einer ungewöhnlichen Nachricht aus Ulm. = {And now to an unusual piece of news from Ulm.|Og nå til en uvanlig nyhet fra Ulm.}
- Reporter: Dort wurde gestern der längste Strudel der Region gebacken: genau 43 Meter! = {Yesterday the longest strudel in the region was baked there: exactly 43 metres!|Der ble regionens lengste strudel bakt i går: nøyaktig 43 meter!}
- Moderatorin: Wie viele Menschen haben daran gearbeitet? = {How many people worked on it?|Hvor mange jobbet med den?}
- Reporter: Etwa sechzig Freiwillige, und zwar seit vier Uhr morgens. Verwendet wurden 200 Kilo Äpfel. = {About sixty volunteers, from four in the morning. 200 kilos of apples were used.|Omtrent seksti frivillige, fra klokka fire om morgenen. Det ble brukt 200 kilo epler.}
- Moderatorin: Und ist noch etwas übrig? = {And is there any left?|Og er det noe igjen?}
- Reporter: Kein Krümel. Der Erlös von 3.000 Euro geht an den Kinderhospizdienst. = {Not a crumb. The proceeds of 3,000 euros go to the children’s hospice service.|Ikke en smule. Inntekten på 3000 euro går til barnehospicet.}
mc: Was wurde gebacken? = ein Strudel ; ein Brot ; eine Torte
mc: Was passiert mit dem Geld? = Es wird gespendet. ; Die Freiwilligen bekommen es. ; Man kauft Äpfel davon. ; Es gab kein Geld.
d: Verwendet wurden 200 Kilo Äpfel. = {200 kilos of apples were used.|Det ble brukt 200 kilo epler.}
@ h-b2-01 | B2 | Die Verhandlung | {Work|Arbeid} | {Salary talks with the boss.|Lønnssamtale med sjefen.}
- Frau Dr. Kern: Herr Nowak, Sie wollten mit mir über Ihr Gehalt sprechen. = {Mr Nowak, you wanted to talk to me about your salary.|Herr Nowak, du ville snakke med meg om lønna di.}
- Herr Nowak: Genau. Ich habe im letzten Jahr zusätzlich das Projekt in Posen übernommen, und zwar erfolgreich, wie ich finde. = {Exactly. Last year I also took on the project in Poznań, and successfully, I think.|Nettopp. I fjor overtok jeg prosjektet i Poznań i tillegg, og det med suksess, synes jeg.}
- Frau Dr. Kern: Das bestreitet niemand. Allerdings ist unser Budget begrenzt. = {Nobody disputes that. However, our budget is limited.|Det er det ingen som bestrider. Men budsjettet vårt er begrenset.}
- Herr Nowak: Das verstehe ich. Ich hatte an acht Prozent gedacht. = {I understand that. I had been thinking of eight per cent.|Det forstår jeg. Jeg hadde tenkt meg åtte prosent.}
- Frau Dr. Kern: Fünf Prozent könnte ich sofort zusagen. Über den Rest ließe sich im Herbst noch einmal reden. = {I could agree to five per cent right away. We could talk about the rest again in autumn.|Fem prosent kunne jeg si ja til med en gang. Resten kunne vi snakke om igjen til høsten.}
- Herr Nowak: Einverstanden, sofern wir das schriftlich festhalten. = {Agreed, provided we put it in writing.|Greit, forutsatt at vi får det skriftlig.}
mc: Womit begründet Herr Nowak seinen Wunsch? = mit zusätzlicher Verantwortung ; mit hohen Mieten ; mit einem anderen Angebot
mc: Worauf einigen sie sich? = fünf Prozent jetzt, später neu sprechen ; acht Prozent sofort ; nichts ; dreizehn Prozent im Herbst
d: Das bestreitet niemand. = {Nobody disputes that.|Det er det ingen som bestrider.}
@ h-b2-02 | B2 | Das Interview: Leben ohne Auto | {Society|Samfunn} | {An interview for a podcast.|Et intervju til en podkast.}
- Interviewer: Frau Lehmann, Sie haben vor einem Jahr Ihr Auto verkauft. Bereuen Sie es? = {Mrs Lehmann, you sold your car a year ago. Do you regret it?|Fru Lehmann, du solgte bilen for et år siden. Angrer du?}
- Frau Lehmann: Im Alltag überhaupt nicht. Ich hätte nur nicht gedacht, wie oft man sich rechtfertigen muss. = {Not at all in everyday life. I just wouldn’t have thought how often you have to justify yourself.|Ikke i det hele tatt i hverdagen. Jeg hadde bare ikke trodd hvor ofte man må forsvare seg.}
- Interviewer: Wem gegenüber denn? = {To whom?|Overfor hvem da?}
- Frau Lehmann: Vor allem gegenüber Autofahrern, die glauben, ich wolle ihnen etwas verbieten. Dabei spare ich einfach 300 Euro im Monat. = {Mainly to drivers who believe I want to forbid them something. But I’m simply saving 300 euros a month.|Særlig overfor bilister som tror jeg vil forby dem noe. Men jeg sparer rett og slett 300 euro i måneden.}
- Interviewer: Und wenn Sie doch mal eins brauchen? = {And if you do need one some time?|Og hvis du likevel trenger en av og til?}
- Frau Lehmann: Dann leihe ich mir eins. Das kam bisher genau viermal vor. = {Then I borrow one. That has happened exactly four times so far.|Da låner jeg en. Det har skjedd nøyaktig fire ganger hittil.}
mc: Was überrascht Frau Lehmann? = dass sie sich oft rechtfertigen muss ; dass sie viel Geld ausgibt ; dass sie oft ein Auto braucht
mc: Warum hat sie kein Auto mehr? Sie nennt … = das gesparte Geld ; ein Verbot ; einen Unfall ; ihre Gesundheit
d: Das kam bisher genau viermal vor. = {That has happened exactly four times so far.|Det har skjedd nøyaktig fire ganger hittil.}
@ h-c1-01 | C1 | Auf der Lesung | {Culture|Kultur} | {An author answers a question from the audience.|En forfatter svarer på et spørsmål fra publikum.}
- Zuhörer: Ihre Hauptfigur schweigt fast den ganzen Roman über. War das von Anfang an so geplant? = {Your main character is silent for almost the whole novel. Was that planned from the beginning?|Hovedpersonen din tier nesten gjennom hele romanen. Var det planlagt fra begynnelsen?}
- Autorin: Ehrlich gesagt nicht. In der ersten Fassung redete sie ununterbrochen, und niemand hätte sie ertragen. = {To be honest, no. In the first version she talked non-stop, and nobody could have stood her.|Ærlig talt, nei. I første versjon snakket hun uavbrutt, og ingen ville ha holdt henne ut.}
- Zuhörer: Und was hat Sie umgestimmt? = {And what changed your mind?|Og hva fikk deg til å ombestemme deg?}
- Autorin: Mein Lektor strich probeweise alle ihre Sätze. Plötzlich stand da eine Frau, der man zuhören wollte. = {As a trial my editor deleted all her sentences. Suddenly there was a woman you wanted to listen to.|Redaktøren min strøk alle setningene hennes på prøve. Plutselig sto det en kvinne der som man ville høre på.}
- Zuhörer: Das klingt schmerzhaft. = {That sounds painful.|Det høres smertefullt ut.}
- Autorin: War es auch. Aber manchmal besteht Schreiben eben darin, das Geschriebene wieder loszulassen. = {It was. But sometimes writing simply consists of letting go of what you’ve written.|Det var det også. Men av og til består skriving rett og slett i å gi slipp på det man har skrevet.}
mc: Warum schweigt die Figur? = Der Lektor hatte ihre Sätze gestrichen. ; Es war von Anfang an geplant. ; Die Autorin mochte sie nicht.
mc: Was meint die Autorin am Ende? = Weglassen gehört zum Schreiben. ; Schreiben ist leicht. ; Lektoren stören nur. ; Figuren müssen viel reden.
d: Das klingt schmerzhaft. = {That sounds painful.|Det høres smertefullt ut.}
@ h-a2-04 | A2 | Grillen im Garten | {Invitations|Invitasjoner} | {Paul invites Lea to a barbecue.|Paul inviterer Lea på grilling.}
- Paul: Hallo, Lea! Wir grillen am Samstag im Garten. Kommst du auch? = {Hi, Lea! We’re having a barbecue in the garden on Saturday. Will you come too?|Hei, Lea! Vi griller i hagen på lørdag. Kommer du også?}
- Lea: Gern! Um wie viel Uhr fangt ihr an? = {I’d love to! What time do you start?|Gjerne! Når begynner dere?}
- Paul: Um fünf. Bring bitte einen Salat mit, Fleisch haben wir genug. = {At five. Please bring a salad, we’ve got enough meat.|Klokka fem. Ta med en salat, er du snill, kjøtt har vi nok av.}
- Lea: Ich esse kein Fleisch mehr. Kann ich Gemüse auf den Grill legen? = {I don’t eat meat any more. Can I put vegetables on the barbecue?|Jeg spiser ikke kjøtt lenger. Kan jeg legge grønnsaker på grillen?}
- Paul: Natürlich! Und wenn es regnet, essen wir in der Küche. = {Of course! And if it rains, we’ll eat in the kitchen.|Selvfølgelig! Og hvis det regner, spiser vi på kjøkkenet.}
- Lea: Super, dann bis Samstag! = {Great, see you on Saturday then!|Supert, da ses vi på lørdag!}
mc: {What does Paul ask Lea to bring?|Hva ber Paul Lea om å ta med?} = {a salad|en salat} ; {meat|kjøtt} ; {drinks|drikke} ; {a cake|en kake}
mc: {What happens if it rains?|Hva skjer hvis det regner?} = {They eat in the kitchen.|De spiser på kjøkkenet.} ; {They meet on Sunday.|De møtes på søndag.} ; {They go to a restaurant.|De går på restaurant.} :: „… wenn es regnet, essen wir in der Küche.“
d: Super, dann bis Samstag! = {Great, see you on Saturday then!|Supert, da ses vi på lørdag!}
@ h-b1-03 | B1 | Die kaputte Lampe | {Shopping|Handel} | {A customer rings an online shop.|En kunde ringer til en nettbutikk.}
- Tobias: Kundenservice, mein Name ist Tobias Reuter. Was kann ich für Sie tun? = {Customer service, my name is Tobias Reuter. What can I do for you?|Kundeservice, mitt navn er Tobias Reuter. Hva kan jeg gjøre for deg?}
- Frau Albrecht: Ich habe eine Lampe bestellt, aber sie ist kaputt angekommen. = {I ordered a lamp, but it was broken when it arrived.|Jeg har bestilt en lampe, men den var ødelagt da den kom.}
- Tobias: Das tut mir leid. War das Paket beschädigt? = {I’m sorry about that. Was the parcel damaged?|Det var leit. Var pakken skadet?}
- Frau Albrecht: Nein, von außen sah alles gut aus. Nur der Schirm hat einen Riss. = {No, everything looked fine from the outside. It’s only the shade that has a crack.|Nei, utenpå så alt fint ut. Det er bare skjermen som har en sprekk.}
- Tobias: Dann schicken wir Ihnen einen neuen Schirm. Die Lampe selbst können Sie behalten. = {Then we’ll send you a new shade. You can keep the lamp itself.|Da sender vi deg en ny skjerm. Selve lampa kan du beholde.}
- Frau Albrecht: Muss ich den alten zurückschicken? = {Do I have to send the old one back?|Må jeg sende tilbake den gamle?}
- Tobias: Nein, den dürfen Sie wegwerfen. Ich brauche nur ein Foto davon. = {No, you may throw it away. I just need a photo of it.|Nei, den kan du kaste. Jeg trenger bare et bilde av den.}
- Frau Albrecht: Das schicke ich Ihnen heute noch. = {I’ll send it to you today.|Det sender jeg deg i løpet av dagen.}
mc: Was genau ist kaputt? = der Lampenschirm ; das Paket ; das Kabel ; die ganze Lampe
mc: Was soll Frau Albrecht schicken? = ein Foto ; die ganze Lampe ; den alten Schirm ; die Rechnung
d: Muss ich den alten zurückschicken? = {Do I have to send the old one back?|Må jeg sende tilbake den gamle?}
@ h-b1-04 | B1 | Reparieren statt wegwerfen | {Media|Medier} | {A radio report about a repair café.|Et radioinnslag om en reparasjonskafé.}
- Moderatorin: Ihr Toaster ist kaputt? Im Repair-Café in Kassel wird er repariert. Herr Vogt, wie funktioniert das? = {Your toaster is broken? At the repair café in Kassel, they’ll repair it. Mr Vogt, how does it work?|Er brødristeren din ødelagt? På reparasjonskafeen i Kassel blir den reparert. Herr Vogt, hvordan fungerer det?}
- Herr Vogt: Die Leute bringen ihre Geräte mit, und wir reparieren sie gemeinsam. = {People bring their appliances, and we repair them together.|Folk tar med seg apparatene sine, og vi reparerer dem sammen.}
- Moderatorin: Und was kostet das? = {And what does it cost?|Og hva koster det?}
- Herr Vogt: Die Hilfe ist kostenlos. Man bezahlt nur die Ersatzteile. = {The help is free. You only pay for the spare parts.|Hjelpen er gratis. Man betaler bare for reservedelene.}
- Moderatorin: Klappt es denn immer? = {And does it always work?|Går det alltid bra?}
- Herr Vogt: Leider nicht. Etwa jedes dritte Gerät können wir nicht retten. = {Unfortunately not. We can’t save about one appliance in three.|Dessverre ikke. Omtrent hvert tredje apparat klarer vi ikke å redde.}
- Moderatorin: Wann kann man vorbeikommen? = {When can people drop in?|Når kan man komme innom?}
- Herr Vogt: Jeden ersten Samstag im Monat, ab zehn Uhr. = {On the first Saturday of every month, from ten o’clock.|Den første lørdagen i hver måned, fra klokka ti.}
mc: Was muss man bezahlen? = nur die Ersatzteile ; die Arbeitszeit ; den Eintritt ; gar nichts
mc: Wie oft klappt die Reparatur nicht? = ungefähr bei einem von drei Geräten ; bei fast allen Geräten ; nie ; bei einem von zehn Geräten
d: Wann kann man vorbeikommen? = {When can people drop in?|Når kan man komme innom?}
@ h-b2-03 | B2 | Die Mieterversammlung | {Housing|Bolig} | {A landlord and a tenant discuss building work.|En utleier og en leietaker diskuterer byggearbeid.}
- Herr Sommer: Die Fassade muss gedämmt werden, daran führt kein Weg vorbei. = {The façade has to be insulated, there’s no way round it.|Fasaden må isoleres, det er ingen vei utenom.}
- Frau Yilmaz: Das mag sein. Aber wer garantiert uns, dass die Miete danach bezahlbar bleibt? = {That may be so. But who can guarantee that the rent will still be affordable afterwards?|Det kan så være. Men hvem garanterer oss at vi har råd til leia etterpå?}
- Herr Sommer: Sie steigt um höchstens fünfzig Euro im Monat. Dafür sinken die Heizkosten. = {It will go up by fifty euros a month at most. In return, heating costs will go down.|Den stiger med høyst femti euro i måneden. Til gjengjeld synker oppvarmingskostnadene.}
- Frau Yilmaz: Um wie viel denn? = {By how much?|Med hvor mye da?}
- Herr Sommer: Genau lässt sich das noch nicht sagen. = {It’s not possible to say exactly yet.|Det er ikke mulig å si nøyaktig ennå.}
- Frau Yilmaz: Dann hätten wir Ihre Schätzung gern schriftlich, bevor die Bauarbeiten beginnen. = {Then we’d like to have your estimate in writing before the building work starts.|Da vil vi gjerne ha anslaget ditt skriftlig før byggearbeidet begynner.}
- Herr Sommer: Das ist nur fair. Die bekommen Sie bis Ende des Monats. = {That’s only fair. You’ll have it by the end of the month.|Det er ikke mer enn rimelig. Dere får det innen utgangen av måneden.}
mc: Welche Sorge hat Frau Yilmaz? = dass die Miete zu hoch wird ; dass die Bauarbeiten zu laut sind ; dass die Heizung ausfällt ; dass sie ausziehen muss
mc: Was fordert sie? = eine schriftliche Schätzung vor Baubeginn ; eine neue Heizung ; fünfzig Euro im Monat ; einen anderen Vermieter
d: Genau lässt sich das noch nicht sagen. = {It’s not possible to say exactly yet.|Det er ikke mulig å si nøyaktig ennå.}
@ h-c1-02 | C1 | Durchaus interessant | {Language & nuances|Språk og nyanser} | {Two colleagues interpret the boss’s feedback.|To kolleger tolker tilbakemeldingen fra sjefen.}
- Nina: Und, wie fand die Chefin deinen Entwurf? = {So, what did the boss think of your draft?|Nå, hva syntes sjefen om utkastet ditt?}
- Felix: Sie sagte, er sei „durchaus interessant“. = {She said it was “quite interesting, really”.|Hun sa at det var «absolutt interessant».}
- Nina: Oje. Das heißt bei ihr so viel wie: Fang noch mal von vorne an. = {Oh dear. Coming from her, that means something like: start again from scratch.|Å nei. Når hun sier det, betyr det omtrent: Begynn på nytt.}
- Felix: Meinst du? Ich hatte mich schon gefreut. = {Do you think so? I was already feeling pleased.|Tror du? Jeg hadde allerede rukket å glede meg.}
- Nina: Wäre sie begeistert gewesen, hätte sie dir sofort die nächste Aufgabe gegeben. = {If she had been delighted, she would have given you the next task straight away.|Hadde hun vært begeistret, ville hun ha gitt deg neste oppgave med en gang.}
- Felix: Na toll. Und warum sagt sie das nicht einfach? = {Oh, great. And why doesn’t she just say so?|Å, flott. Og hvorfor sier hun ikke det rett ut?}
- Nina: Weil sie niemanden vor den Kopf stoßen will. Frag sie doch, was sie konkret ändern würde. = {Because she doesn’t want to offend anyone. Why don’t you ask her what exactly she would change?|Fordi hun ikke vil støte noen. Spør henne heller hva hun konkret ville endret.}
- Felix: Das wird wohl das Beste sein. = {That’s probably the best thing to do.|Det er nok det beste.}
mc: Wie versteht Nina das Lob der Chefin? = als versteckte Kritik ; als echte Begeisterung ; als Witz ; als neue Aufgabe
mc: Was rät sie Felix? = nach konkreten Änderungen zu fragen ; sich zu beschweren ; nichts zu tun ; den Entwurf anderen zu zeigen
d: Das wird wohl das Beste sein. = {That’s probably the best thing to do.|Det er nok det beste.}
@ h-c1-03 | C1 | Die schönsten Fälschungen | {Culture|Kultur} | {A museum director talks about an unusual exhibition.|En museumsdirektør forteller om en uvanlig utstilling.}
- Moderator: Frau Adler, Ihr Museum zeigt absichtlich Fälschungen. Was versprechen Sie sich davon? = {Mrs Adler, your museum is showing forgeries on purpose. What do you hope to achieve?|Fru Adler, museet ditt viser forfalskninger med vilje. Hva håper du å oppnå med det?}
- Frau Adler: Eine Fälschung verrät oft mehr über ihre Zeit als ein Original. = {A forgery often reveals more about its time than an original.|En forfalskning røper ofte mer om sin tid enn en original.}
- Moderator: Inwiefern? = {In what way?|På hvilken måte?}
- Frau Adler: Sie zeigt, was man damals sehen wollte. Jahrzehnte später fällt sie auf, weil sich der Geschmack gewandelt hat. = {It shows what people wanted to see back then. Decades later it stands out because tastes have changed.|Den viser hva man ønsket å se den gangen. Flere tiår senere blir den lagt merke til fordi smaken har endret seg.}
- Moderator: Demnach haben sich auch Fachleute täuschen lassen? = {So experts were taken in as well?|Så selv fagfolk har latt seg lure?}
- Frau Adler: Selbstverständlich, mich eingeschlossen. Eines der Bilder hielt ich jahrelang für echt. = {Of course, myself included. For years I thought one of the pictures was genuine.|Selvsagt, meg selv inkludert. Et av bildene trodde jeg i årevis var ekte.}
- Moderator: Das geben Sie offen zu? = {You admit that openly?|Det innrømmer du åpent?}
- Frau Adler: Warum nicht? Wer sich nie irrt, hat sich nie festgelegt. = {Why not? Anyone who is never wrong has never committed themselves.|Hvorfor ikke? Den som aldri tar feil, har aldri våget å mene noe bestemt.}
mc: Warum fallen Fälschungen später auf? = weil sich der Geschmack ändert ; weil die Farben verblassen ; weil die Fälscher gestehen ; weil Originale verschwinden
mc: Was erzählt Frau Adler über sich selbst? = Sie hat sich selbst einmal täuschen lassen. ; Sie hat früher Bilder gefälscht. ; Sie erkennt jede Fälschung sofort. ; Sie sammelt nur Originale.
d: Das geben Sie offen zu? = {You admit that openly?|Det innrømmer du åpent?}
`;

const listening = LISTENING.split(/^@ /m).slice(1).map((block, n) => {
  const [head, ...body] = rows(block);
  const [id, level, title, topic, situation] = split(head!, '|').map((x) => x.trim()) as [string, Level, string, string, string];
  if (!situation) throw new ContentError(`Hörtext unvollständig: ${head}`);
  const lines = body.filter((l) => l.startsWith('- ')).map((l) => {
    const [left, de] = eq(l.slice(2));
    const i = left.indexOf(': ');
    return { speaker: left.slice(0, i), no: left.slice(i + 2), de: dual(de) };
  });
  const make = exercises({ prefix: id, level, skillId: skill('listen', level), objective: title, practiceId: id });
  const listen = lines.map((l) => `${l.speaker}: ${l.no}`).join('\n');
  const ex = body.filter((l) => !l.startsWith('- ')).map((l, i): RawExercise => {
    if (l.startsWith('d: ')) {
      const [s, tr] = eq(l.slice(3));
      return make.dictation(s, dual(tr), { why: `„${s}“ – ${dual(tr)}` });
    }
    const e = exercise(l, make, `${id}.${i}`);
    // the question belongs to the dialogue that is played
    return { ...e, instruction: 'Hör dir den Text an und beantworte die Frage.', area: 'listening', payload: { ...e.payload, listen } };
  });
  const item: ListeningItem = { id, level, order: n + 1, title, topic: dual(topic), situation: dual(situation), lines, exerciseIds: ex.map((e) => e.id) };
  return { item, ex };
});
export const listeningItems = listening.map((l) => l.item);
export const listeningExercises = listening.flatMap((l) => l.ex);

// ───────────── speaking sets ─────────────
const SPEAKING = String.raw`
@ s-a0-01 | A0 | {First words|Første ord} | {Greetings|Hilsener}
Hallo! = {Hello!|Hei!}
Guten Morgen. = {Good morning.|God morgen.}
Vielen Dank! = {Thank you very much!|Tusen takk!}
Ich heiße Lena. = {My name is Lena.|Jeg heter Lena.}
Auf Wiedersehen! = {Goodbye!|Ha det bra!}
@ s-a0-02 | A0 | ä, ö, ü | {Sounds|Lyder}
Das Mädchen ist schön. = {The girl is beautiful.|Jenta er pen.}
Ich bin müde. = {I am tired.|Jeg er trøtt.}
Fünf Brötchen, bitte. = {Five rolls, please.|Fem rundstykker, takk.}
Die Tür ist grün. = {The door is green.|Døra er grønn.}
Wir hören Musik. = {We’re listening to music.|Vi hører på musikk.}
@ s-a0-03 | A0 | ch, sch, z | {Sounds|Lyder}
Ich möchte nicht. = {I don’t want to.|Jeg vil ikke.}
Das Buch ist nicht schlecht. = {The book isn’t bad.|Boka er ikke dårlig.}
Zehn Schüler schlafen. = {Ten pupils are asleep.|Ti elever sover.}
Die Schweiz ist schön. = {Switzerland is beautiful.|Sveits er vakkert.}
Wir sprechen Deutsch. = {We speak German.|Vi snakker tysk.}
@ s-a1-01 | A1 | {Introducing myself|Presentere meg} | {About me|Om meg}
Ich komme aus England. = {I come from England.|Jeg kommer fra England.}
Jetzt wohne ich in Leipzig. = {Now I live in Leipzig.|Nå bor jeg i Leipzig.}
Ich arbeite als Koch. = {I work as a cook.|Jeg jobber som kokk.}
Ich lerne seit einem Jahr Deutsch. = {I have been learning German for a year.|Jeg har lært tysk i ett år.}
Mein Bruder hat zwei Kinder. = {My brother has two children.|Broren min har to barn.}
@ s-a1-02 | A1 | {Shopping and eating|Handle og spise} | {Shopping|Handle}
Ich hätte gern zwei Brötchen. = {I’d like two rolls.|Jeg vil gjerne ha to rundstykker.}
Was kostet der Käse? = {How much is the cheese?|Hva koster osten?}
Kann ich mit Karte zahlen? = {Can I pay by card?|Kan jeg betale med kort?}
Ich nehme den Apfelkuchen. = {I’ll have the apple cake.|Jeg tar eplekaka.}
Das macht zusammen neun Euro. = {That’s nine euros altogether.|Det blir ni euro til sammen.}
@ s-a2-01 | A2 | {Travelling|Reise} | {Transport|Transport}
Einmal nach Hamburg und zurück, bitte. = {A return to Hamburg, please.|En tur-retur til Hamburg, takk.}
Von welchem Gleis fährt der Zug ab? = {Which platform does the train leave from?|Hvilket spor går toget fra?}
Wir haben den Anschluss verpasst. = {We missed the connection.|Vi mistet forbindelsen.}
Ich habe ein Zimmer reserviert. = {I have booked a room.|Jeg har bestilt rom.}
Das WLAN funktioniert leider nicht. = {Unfortunately the wifi doesn’t work.|Trådløst nett virker dessverre ikke.}
@ s-a2-02 | A2 | {At the doctor’s|Hos legen} | {Health|Helse}
Mir tut der Rücken weh. = {My back hurts.|Jeg har vondt i ryggen.}
Ich habe seit gestern Fieber. = {I’ve had a temperature since yesterday.|Jeg har hatt feber siden i går.}
Wie oft soll ich die Tabletten nehmen? = {How often should I take the tablets?|Hvor ofte skal jeg ta tablettene?}
Ich bin gegen Nüsse allergisch. = {I’m allergic to nuts.|Jeg er allergisk mot nøtter.}
Brauche ich einen neuen Termin? = {Do I need another appointment?|Trenger jeg ny time?}
@ s-b1-01 | B1 | {At work|På jobben} | {Workplace|Arbeidsplass}
Könntest du mir das noch einmal erklären? = {Could you explain that to me again?|Kunne du forklare meg det en gang til?}
Ich kümmere mich morgen darum. = {I’ll take care of it tomorrow.|Jeg tar meg av det i morgen.}
Wann soll der Bericht fertig sein? = {When should the report be finished?|Når skal rapporten være ferdig?}
Ich freue mich auf die Zusammenarbeit. = {I’m looking forward to working together.|Jeg gleder meg til samarbeidet.}
Leider muss ich heute früher gehen. = {Unfortunately I have to leave earlier today.|Dessverre må jeg gå tidligere i dag.}
@ s-b1-02 | B1 | {Opinions|Meninger} | {Discussion|Diskusjon}
Ich bin der Meinung, dass wir warten sollten. = {I think that we should wait.|Jeg mener at vi bør vente.}
Das sehe ich ganz anders. = {I see that quite differently.|Det ser jeg helt annerledes på.}
Einerseits hast du recht, andererseits ist es teuer. = {On the one hand you’re right, on the other it’s expensive.|På den ene siden har du rett, på den andre er det dyrt.}
Obwohl es regnet, gehen wir spazieren. = {Although it’s raining, we’re going for a walk.|Selv om det regner, går vi tur.}
Das kommt darauf an. = {It depends.|Det kommer an på.}
@ s-b2-01 | B2 | {In the interview|På intervjuet} | {Job interview|Jobbintervju}
Meine Stärken liegen in der Planung. = {My strengths lie in planning.|Styrken min er planlegging.}
An dieser Stelle reizt mich die Verantwortung. = {What attracts me about this job is the responsibility.|Det som frister med stillingen, er ansvaret.}
Wie sieht ein typischer Arbeitstag aus? = {What does a typical working day look like?|Hvordan ser en typisk arbeidsdag ut?}
Ich könnte zum ersten Mai anfangen. = {I could start on the first of May.|Jeg kunne begynne første mai.}
Wenn ich das gewusst hätte, hätte ich anders entschieden. = {If I had known that, I would have decided differently.|Hadde jeg visst det, ville jeg ha bestemt meg annerledes.}
@ s-c1-01 | C1 | {Idioms aloud|Uttrykk høyt} | {Idioms|Faste uttrykk}
Da hast du den Nagel auf den Kopf getroffen. = {You hit the nail on the head there.|Der traff du spikeren på hodet.}
Ich drücke dir die Daumen. = {I’ll keep my fingers crossed for you.|Jeg krysser fingrene for deg.}
Das ist nicht mein Bier. = {That’s none of my business.|Det har ikke jeg noe med.}
Wir sollten die Kirche im Dorf lassen. = {We shouldn’t exaggerate.|Vi bør ikke overdrive.}
Das ist doch nicht dein Ernst! = {You can’t be serious!|Det mener du ikke!}
@ s-c1-02 | C1 | {Tongue twisters|Tungekrøllere} | {Pronunciation|Uttale}
Fischers Fritz fischt frische Fische. = {Fischer’s Fritz is fishing for fresh fish.|Fischers Fritz fisker ferske fisker.}
Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid. = {Red cabbage stays red cabbage and a wedding dress stays a wedding dress.|Rødkål forblir rødkål, og brudekjole forblir brudekjole.}
Zehn zahme Ziegen zogen zehn Zentner Zucker zum Zoo. = {Ten tame goats pulled ten hundredweight of sugar to the zoo.|Ti tamme geiter dro ti sentner sukker til dyrehagen.}
In Ulm und um Ulm und um Ulm herum. = {In Ulm and around Ulm and all around Ulm.|I Ulm og rundt Ulm og rundt omkring Ulm.}
Der Cottbuser Postkutscher putzt den Cottbuser Postkutschkasten. = {The Cottbus mail-coach driver polishes the Cottbus mail-coach box.|Postkusken fra Cottbus pusser postvognkassen fra Cottbus.}
`;
const speaking = SPEAKING.split(/^@ /m).slice(1).map((block, n) => {
  const [head, ...body] = rows(block);
  const [id, level, title, topic] = split(head!, '|').map((x) => x.trim()) as [string, Level, string, string];
  const sentences = body.map((l) => eq(l)).map(([no, de]) => ({ no, de: dual(de) }));
  const lv = level === 'B2' || level === 'C1' ? 'B1' : level;
  const make = exercises({ prefix: id, level, skillId: skill('speak', lv as Level).replace('social', 'work'), objective: dual(title), practiceId: id });
  const ex = sentences.map((s) => make.speak(s.no, s.de, { why: `„${s.no}“ – ${s.de}` }));
  const set: SpeakingSet = { id, level, order: n + 1, title: dual(title), topic: dual(topic), sentences, exerciseIds: ex.map((e) => e.id) };
  return { set, ex };
});
export const speakingSets = speaking.map((s) => s.set);
export const speakingExercises = speaking.flatMap((s) => s.ex);

// ───────────── speaking scenarios (AI tutor; guided ones also without AI) ─────────────
const VOICE =
  'We are practising speaking: I dictate my answers, so there may be recognition errors (missing punctuation, wrongly recognised words) – ignore pure recognition errors and only correct real language mistakes, briefly. Answer in short sentences that are easy to say (three at most). ';
const play = (situation: string, role: string, goal: string): string => `${VOICE}Role play in German. Situation: ${situation} You play ${role}. My goal: ${goal} You begin in German, suited to my level, and then wait for my answer.`;
export const speakingScenarios: SpeakingScenario[] = [
  { id: 'cafe', title: T('Ordering in a café', 'Bestille på kafé'), level: 'A1', kind: 'guided', description: T('Order, ask for the price, pay.', 'Bestille, spørre om prisen, betale.'), prompt: play('I am in a café in Leipzig.', 'the waiter', 'Order something, ask for the price and pay by card.') },
  { id: 'baeckerei', title: T('At the bakery', 'Hos bakeren'), level: 'A1', kind: 'guided', description: T('Buy bread and cake, deal with questions.', 'Kjøpe brød og kake, svare på spørsmål.'), prompt: play('I am in a bakery on Sunday morning.', 'the shop assistant', 'Buy rolls and two pieces of cake and pay.') },
  { id: 'wohnung', title: T('Viewing a flat', 'Visning'), level: 'A2', kind: 'guided', description: T('Ask about rent, deposit and moving in.', 'Spørre om leie, depositum og innflytting.'), prompt: play('I am viewing a flat.', 'the landlady', 'Ask about rooms, rent, deposit, electricity and the moving-in date.') },
  { id: 'arzt', title: T('At the doctor’s', 'Hos legen'), level: 'A2', kind: 'guided', description: T('Describe symptoms, answer questions.', 'Beskrive symptomer, svare på spørsmål.'), prompt: play('I am at my GP’s because I have had a cough for days.', 'the doctor', 'Describe my symptoms and answer questions about how long and how bad.') },
  { id: 'arbeit', title: T('At work', 'På jobben'), level: 'B1', kind: 'guided', description: T('Ask colleagues for help, agree on tasks.', 'Be kolleger om hjelp, avtale oppgaver.'), prompt: play('It is my second day at work. I don’t quite understand a task.', 'my colleague Sabine', 'Ask for help, check I have understood and agree on a solution.') },
  { id: 'gespraech', title: T('Job interview', 'Jobbintervju'), level: 'B2', kind: 'guided', description: T('Talk about experience, strengths and motivation.', 'Snakke om erfaring, styrker og motivasjon.'), prompt: play('A job interview for a position in my profession (see profile).', 'the head of human resources', 'Introduce myself, name strengths and ask two questions of my own.') },
  { id: 'frei', title: T('Free conversation', 'Fri samtale'), level: 'A2', kind: 'free', description: T('Chat about a topic you choose – the tutor asks questions.', 'Prat om et tema du velger – tutoren stiller spørsmål.'), prompt: `${VOICE}Let’s have a free conversation in German. First ask me what I would like to talk about, then ask me questions suited to my level.` },
  { id: 'pruefung', title: T('Exam simulation (oral)', 'Prøvesimulering (muntlig)'), level: 'B1', kind: 'exam', description: T('Five questions as in an oral exam, an assessment at the end.', 'Fem spørsmål som på en muntlig prøve, en vurdering til slutt.'), prompt: `${VOICE}Simulate an oral German exam at level B1 (not an official exam). Ask me five questions one after another and give me a short assessment at the end.` },
];

// ───────────── guided dialogues without AI ─────────────
//  @ scenario | level | role      ? partner line = {translation}      ! {task}      - possible answer = {translation}
const DIALOGUES = String.raw`
@ cafe | A1 | Kellner
? Guten Tag! Was darf es sein? = {Hello! What can I get you?|God dag! Hva skal det være?}
! {Order a coffee and a piece of cake.|Bestill en kaffe og et kakestykke.}
- Ich hätte gern einen Kaffee und ein Stück Kuchen. = {I’d like a coffee and a piece of cake.|Jeg vil gjerne ha en kaffe og et kakestykke.}
- Einen Kaffee und ein Stück Kuchen, bitte. = {A coffee and a piece of cake, please.|En kaffe og et kakestykke, takk.}
? Möchten Sie Sahne zum Kuchen? = {Would you like cream with the cake?|Vil du ha krem til kaka?}
! {Say: yes, please.|Si: ja takk.}
- Ja, gern. = {Yes, please.|Ja, gjerne.}
- Ja, bitte. = {Yes, please.|Ja takk.}
? So, bitte schön! Möchten Sie sonst noch etwas? = {There you are! Would you like anything else?|Vær så god! Vil du ha noe mer?}
! {Say no and ask for the bill.|Si nei og be om regningen.}
- Nein danke. Ich möchte bitte zahlen. = {No, thank you. I’d like to pay, please.|Nei takk. Jeg vil gjerne betale.}
- Nein, danke. Die Rechnung, bitte. = {No, thank you. The bill, please.|Nei takk. Regningen, takk.}
? Das macht sieben Euro achtzig. = {That’s seven euros eighty.|Det blir sju euro og åtti.}
! {Give nine euros and say keep the change.|Gi ni euro og si at det er greit sånn.}
- Neun Euro, stimmt so. = {Nine euros, keep the change.|Ni euro, det er greit sånn.}
- Machen Sie neun Euro, bitte. = {Make it nine euros, please.|Si ni euro, takk.}
? Vielen Dank und einen schönen Tag noch! = {Thank you and have a nice day!|Tusen takk, og ha en fin dag!}
! {Say thank you and goodbye.|Takk og si ha det.}
- Danke, Ihnen auch! Auf Wiedersehen! = {Thank you, you too! Goodbye!|Takk, i like måte! Ha det!}
- Vielen Dank, gleichfalls! Tschüss! = {Thank you, same to you! Bye!|Tusen takk, i like måte! Ha det!}
@ baeckerei | A1 | Verkäuferin
? Guten Morgen! Wer ist dran? = {Good morning! Who’s next?|God morgen! Hvem er det sin tur?}
! {Say it’s your turn and ask for six rolls.|Si at det er din tur, og be om seks rundstykker.}
- Ich! Sechs Brötchen, bitte. = {Me! Six rolls, please.|Min! Seks rundstykker, takk.}
- Ich bin dran. Ich hätte gern sechs Brötchen. = {It’s my turn. I’d like six rolls.|Det er min tur. Jeg vil gjerne ha seks rundstykker.}
? Helle oder dunkle? = {White or brown?|Lyse eller mørke?}
! {Take three of each.|Ta tre av hver.}
- Drei helle und drei dunkle, bitte. = {Three white and three brown, please.|Tre lyse og tre mørke, takk.}
- Von jedem drei, bitte. = {Three of each, please.|Tre av hver, takk.}
? Gern. Darf es sonst noch etwas sein? = {Of course. Anything else?|Gjerne. Noe mer?}
! {Ask if the apple cake is fresh.|Spør om eplekaka er fersk.}
- Ist der Apfelkuchen von heute? = {Is the apple cake from today?|Er eplekaka fra i dag?}
- Ist der Apfelkuchen frisch? = {Is the apple cake fresh?|Er eplekaka fersk?}
? Ja, ganz frisch aus dem Ofen! = {Yes, fresh from the oven!|Ja, helt fersk fra ovnen!}
! {Buy two pieces.|Kjøp to stykker.}
- Dann nehme ich zwei Stück. = {Then I’ll take two pieces.|Da tar jeg to stykker.}
- Super, dann bitte zwei Stück davon. = {Great, two pieces of that then, please.|Supert, da tar jeg to stykker av den, takk.}
? Das macht acht Euro vierzig. Brauchen Sie eine Tüte? = {That’s eight euros forty. Do you need a bag?|Det blir åtte euro og førti. Trenger du en pose?}
! {Say no, you have a bag with you.|Si nei, du har med deg en veske.}
- Nein danke, ich habe eine Tasche dabei. = {No thanks, I have a bag with me.|Nei takk, jeg har med en veske.}
- Danke, das geht so. = {Thanks, I’m fine without.|Takk, det går fint uten.}
@ wohnung | A2 | Vermieterin
? Schön, dass Sie da sind. Haben Sie schon Fragen? = {Nice that you’re here. Do you have any questions yet?|Så fint at du er her. Har du noen spørsmål allerede?}
! {Ask how much the rent is.|Spør hvor høy leia er.}
- Wie hoch ist die Miete? = {How much is the rent?|Hvor høy er leia?}
- Was kostet die Wohnung im Monat? = {How much is the flat per month?|Hva koster leiligheten i måneden?}
? Sechshundert Euro kalt, plus Nebenkosten. = {Six hundred euros without extras, plus additional costs.|Seks hundre euro uten tillegg, pluss tilleggskostnader.}
! {Ask if heating and electricity are included.|Spør om oppvarming og strøm er inkludert.}
- Sind Heizung und Strom in den Nebenkosten enthalten? = {Are heating and electricity included in the additional costs?|Er oppvarming og strøm inkludert i tilleggskostnadene?}
- Ist das mit Heizung und Strom? = {Is that with heating and electricity?|Er det med oppvarming og strøm?}
? Heizung ja, Strom nein. = {Heating yes, electricity no.|Oppvarming ja, strøm nei.}
! {Ask about the deposit.|Spør om depositumet.}
- Wie hoch ist die Kaution? = {How much is the deposit?|Hvor stort er depositumet?}
- Muss ich eine Kaution zahlen? = {Do I have to pay a deposit?|Må jeg betale depositum?}
? Zwei Monatsmieten. Wann möchten Sie denn einziehen? = {Two months’ rent. When would you like to move in?|To månedsleier. Når vil du flytte inn?}
! {Say: on the first of May if possible.|Si: første mai, hvis det er mulig.}
- Zum ersten Mai, wenn das möglich ist. = {On the first of May, if that’s possible.|Første mai, hvis det er mulig.}
- Am liebsten am ersten Mai. = {Preferably on the first of May.|Helst første mai.}
? Das passt gut. Ich rufe Sie morgen an. = {That suits me. I’ll call you tomorrow.|Det passer bra. Jeg ringer deg i morgen.}
! {Thank her and say you like the flat very much.|Takk og si at du liker leiligheten veldig godt.}
- Vielen Dank! Die Wohnung gefällt mir sehr gut. = {Thank you very much! I like the flat a lot.|Tusen takk! Jeg liker leiligheten veldig godt.}
- Danke, das freut mich! Ich finde die Wohnung wirklich schön. = {Thank you, I’m glad! I think the flat is really lovely.|Takk, så hyggelig! Jeg synes leiligheten er veldig fin.}
@ arzt | A2 | Ärztin
? Guten Tag, was kann ich für Sie tun? = {Hello, what can I do for you?|God dag, hva kan jeg gjøre for deg?}
! {Say that you have had a cough for a week.|Si at du har hatt hoste i en uke.}
- Ich habe seit einer Woche Husten. = {I’ve had a cough for a week.|Jeg har hatt hoste i en uke.}
- Seit einer Woche habe ich starken Husten. = {I’ve had a bad cough for a week.|Jeg har hatt kraftig hoste i en uke.}
? Haben Sie auch Fieber? = {Do you have a temperature too?|Har du feber også?}
! {Say: only a little, in the evening.|Si: bare litt, om kvelden.}
- Nur ein bisschen, abends. = {Only a little, in the evening.|Bare litt, om kvelden.}
- Ja, abends manchmal ein wenig. = {Yes, sometimes a little in the evening.|Ja, litt om kvelden av og til.}
? Nehmen Sie regelmäßig Medikamente? = {Do you take any medicine regularly?|Bruker du medisiner regelmessig?}
! {Say no, but you are allergic to penicillin.|Si nei, men at du er allergisk mot penicillin.}
- Nein, aber ich bin gegen Penicillin allergisch. = {No, but I’m allergic to penicillin.|Nei, men jeg er allergisk mot penicillin.}
- Nein. Ich vertrage aber kein Penicillin. = {No. But I can’t tolerate penicillin.|Nei. Men jeg tåler ikke penicillin.}
? Gut, dass Sie das sagen. Ich verschreibe Ihnen einen Hustensaft. = {Good that you tell me. I’ll prescribe you a cough syrup.|Godt at du sier det. Jeg skriver ut en hostesaft.}
! {Ask how often you should take it.|Spør hvor ofte du skal ta den.}
- Wie oft soll ich ihn nehmen? = {How often should I take it?|Hvor ofte skal jeg ta den?}
- Wie oft am Tag muss ich den Saft nehmen? = {How often a day do I have to take the syrup?|Hvor ofte om dagen må jeg ta saften?}
? Dreimal am Tag. Brauchen Sie eine Krankschreibung? = {Three times a day. Do you need a sick note?|Tre ganger om dagen. Trenger du sykmelding?}
! {Say yes, until Friday.|Si ja, til fredag.}
- Ja, bitte. Bis Freitag. = {Yes, please. Until Friday.|Ja takk. Til fredag.}
- Ja, ich brauche eine bis Freitag. = {Yes, I need one until Friday.|Ja, jeg trenger en til fredag.}
@ arbeit | B1 | Kollegin
? Na, wie läuft dein zweiter Tag? = {So, how’s your second day going?|Nå, hvordan går dag nummer to?}
! {Say: well, but you don’t understand the list.|Si: bra, men at du ikke forstår lista.}
- Ganz gut, aber ich verstehe diese Liste nicht. = {Quite well, but I don’t understand this list.|Ganske bra, men jeg forstår ikke denne lista.}
- Gut, danke! Nur mit dieser Liste komme ich nicht klar. = {Fine, thanks! I just can’t make sense of this list.|Bra, takk! Det er bare denne lista jeg ikke får til.}
? Zeig mal. Ach so, hier musst du nur die Zahlen prüfen. = {Let me see. Oh right, you only have to check the figures here.|La meg se. Å ja, her må du bare kontrollere tallene.}
! {Ask who you send it to afterwards.|Spør hvem du skal sende den til etterpå.}
- Und an wen schicke ich sie danach? = {And who do I send it to afterwards?|Og hvem sender jeg den til etterpå?}
- Alles klar. Wem soll ich sie dann schicken? = {All right. Who should I send it to then?|Den er grei. Hvem skal jeg sende den til da?}
? An Herrn Busch, am besten heute noch. = {To Mr Busch, preferably today.|Til herr Busch, helst i dag.}
! {Say that you’ll take care of it right away.|Si at du tar deg av det med en gang.}
- Gut, ich kümmere mich gleich darum. = {Good, I’ll take care of it right away.|Fint, jeg tar meg av det med en gang.}
- Mache ich sofort. = {I’ll do it right away.|Det gjør jeg med en gang.}
? Super. Kommst du nachher mit in die Kantine? = {Great. Are you coming to the canteen later?|Supert. Blir du med i kantina etterpå?}
! {Accept and ask when.|Takk ja og spør når.}
- Gern! Wann geht ihr denn? = {I’d love to! When are you going?|Gjerne! Når går dere?}
- Ja, sehr gern. Um wie viel Uhr? = {Yes, I’d love to. At what time?|Ja, veldig gjerne. Hvilken tid?}
? So gegen zwölf. = {At about twelve.|Sånn rundt tolv.}
! {Thank her for the help.|Takk for hjelpen.}
- Alles klar, bis dann. Und danke für deine Hilfe! = {All right, see you then. And thanks for your help!|Den er grei, vi ses. Og takk for hjelpen!}
- Super, ich bin dabei. Danke, dass du mir geholfen hast! = {Great, I’m in. Thanks for helping me!|Supert, jeg blir med. Takk for at du hjalp meg!}
@ gespraech | B2 | Personalleiterin
? Schön, dass Sie da sind. Erzählen Sie uns doch kurz etwas über sich. = {Nice to have you here. Tell us a little about yourself.|Så fint at du er her. Fortell oss litt om deg selv.}
! {Introduce yourself: job, experience, why you are here.|Presenter deg: yrke, erfaring, hvorfor du er her.}
- Gern. Ich bin Ingenieur und habe fünf Jahre in der Planung gearbeitet. Jetzt suche ich eine neue Herausforderung. = {Of course. I’m an engineer and have worked in planning for five years. Now I’m looking for a new challenge.|Gjerne. Jeg er ingeniør og har jobbet med planlegging i fem år. Nå ser jeg etter en ny utfordring.}
- Ja, gern. Ich habe Wirtschaft studiert und danach drei Jahre im Einkauf gearbeitet. Nun möchte ich mehr Verantwortung übernehmen. = {Yes, of course. I studied business and then worked in purchasing for three years. Now I’d like to take on more responsibility.|Ja, gjerne. Jeg studerte økonomi og jobbet så i innkjøp i tre år. Nå vil jeg gjerne ta mer ansvar.}
? Was reizt Sie gerade an dieser Stelle? = {What attracts you to this particular job?|Hva er det som frister med nettopp denne stillingen?}
! {Say that it combines technology and contact with customers.|Si at den kombinerer teknikk og kundekontakt.}
- Mich reizt, dass sie Technik und Kundenkontakt verbindet. = {What attracts me is that it combines technology and customer contact.|Det som frister, er at den kombinerer teknikk og kundekontakt.}
- Hier kann ich mein technisches Wissen mit der Arbeit mit Kunden verbinden. = {Here I can combine my technical knowledge with working with customers.|Her kan jeg kombinere den tekniske kunnskapen med kundearbeid.}
? Und wo sehen Sie eine Schwäche? = {And where do you see a weakness?|Og hvor ser du en svakhet?}
! {Name one honestly and say what you do about it.|Nevn en ærlig, og si hva du gjør med den.}
- Ich übernehme manchmal zu viele Aufgaben. Inzwischen plane ich bewusst Pausen ein. = {I sometimes take on too many tasks. By now I deliberately plan breaks.|Jeg tar av og til på meg for mange oppgaver. Nå legger jeg bevisst inn pauser.}
- Vor Publikum zu sprechen fiel mir lange schwer. Deshalb habe ich letztes Jahr einen Kurs gemacht. = {For a long time I found it hard to speak in front of an audience. That’s why I took a course last year.|Det var lenge vanskelig for meg å snakke foran folk. Derfor tok jeg et kurs i fjor.}
? Wie sind Ihre Gehaltsvorstellungen? = {What are your salary expectations?|Hva er lønnskravet ditt?}
! {Name a gross amount per year.|Nevn et bruttobeløp per år.}
- Ich stelle mir etwa 55.000 Euro brutto im Jahr vor. = {I have about 55,000 euros gross a year in mind.|Jeg tenker meg omtrent 55 000 euro brutto i året.}
- Mein Wunsch liegt zwischen 52.000 und 56.000 Euro brutto im Jahr. = {I’m hoping for between 52,000 and 56,000 euros gross a year.|Jeg ønsker meg mellom 52 000 og 56 000 euro brutto i året.}
? Haben Sie noch Fragen an uns? = {Do you have any questions for us?|Har du noen spørsmål til oss?}
! {Ask about training for new staff.|Spør om opplæring av nyansatte.}
- Ja, wie werden neue Mitarbeiter eingearbeitet? = {Yes, how are new employees trained?|Ja, hvordan får nyansatte opplæring?}
- Ja, gern. Wie sehen die ersten Wochen bei Ihnen aus? = {Yes, please. What do the first weeks here look like?|Ja, gjerne. Hvordan ser de første ukene ut hos dere?}
`;
export const guidedDialogues: GuidedDialogue[] = DIALOGUES.split(/^@ /m).slice(1).map((block) => {
  const [head, ...body] = rows(block);
  const [scenarioId, level, partner] = split(head!, '|').map((x) => x.trim()) as [string, Level, string];
  const turns: GuidedDialogue['turns'] = [];
  for (const l of body) {
    const rest = l.slice(2);
    if (l.startsWith('? ')) {
      const [no, de] = eq(rest);
      turns.push({ partner: [no, dual(de)], task: '', answers: [] });
    } else if (l.startsWith('! ')) turns.at(-1)!.task = dual(rest);
    else {
      const [no, de] = eq(rest);
      turns.at(-1)!.answers.push([no, dual(de)]);
    }
  }
  if (turns.some((t) => !t.task || !t.answers.length)) throw new ContentError(`Dialog ${scenarioId} unvollständig`);
  return { scenarioId, level, partner, turns };
});

// ───────────── writing ─────────────
//  @ id | level | {task}     M model text     m {translation}     c {check} ; …     p phrase = {translation} ; …
const WRITING = String.raw`
@ vorstellung | A1 | {Introduce yourself in 3–5 sentences.|Presenter deg i 3–5 setninger.}
M Hallo! Ich heiße Anna und bin 28 Jahre alt. Ich komme aus Norwegen, aber jetzt wohne ich in Bremen. Ich arbeite als Ingenieurin. In meiner Freizeit wandere ich gern und koche gern.
m {Hello! My name is Anna and I’m 28 years old. I come from Norway, but now I live in Bremen. I work as an engineer. In my free time I like hiking and cooking.|Hei! Jeg heter Anna og er 28 år gammel. Jeg kommer fra Norge, men nå bor jeg i Bremen. Jeg jobber som ingeniør. På fritiden liker jeg å gå på tur og lage mat.}
c {Greeting, name and age|Hilsen, navn og alder} ; {Where from, where do you live?|Hvor fra, hvor bor du?} ; {Verb in second place: „Jetzt wohne ich …“|Verbet på andreplass: „Jetzt wohne ich …“} ; {All nouns with a capital letter|Alle substantiv med stor bokstav}
p Ich heiße … = {My name is …|Jeg heter …} ; Ich komme aus … = {I come from …|Jeg kommer fra …} ; Ich arbeite als … = {I work as …|Jeg jobber som …} ; In meiner Freizeit … = {In my free time …|På fritiden …}
@ tagesablauf | A1 | {Describe your daily routine.|Beskriv en vanlig dag.}
M Ich stehe um sieben Uhr auf. Zuerst dusche ich, dann frühstücke ich. Um acht fahre ich mit dem Bus zur Arbeit. Ich arbeite bis vier. Danach kaufe ich ein und koche. Abends sehe ich fern oder rufe Freunde an. Um elf gehe ich ins Bett.
m {I get up at seven. First I shower, then I have breakfast. At eight I go to work by bus. I work until four. After that I go shopping and cook. In the evening I watch TV or call friends. I go to bed at eleven.|Jeg står opp klokka sju. Først dusjer jeg, så spiser jeg frokost. Klokka åtte tar jeg bussen til jobben. Jeg jobber til fire. Etterpå handler jeg og lager mat. Om kvelden ser jeg på TV eller ringer venner. Klokka elleve legger jeg meg.}
c {Times with „um“|Klokkeslett med „um“} ; {Separable verbs: the small word at the end|Løst sammensatte verb: det lille ordet til slutt} ; {zuerst – dann – danach|zuerst – dann – danach} ; {At least five sentences|Minst fem setninger}
p Ich stehe um … auf. = {I get up at …|Jeg står opp klokka …} ; Danach … = {After that …|Etterpå …} ; Ich kaufe ein. = {I go shopping.|Jeg handler.}
@ einladung | A1 | {Invite friends to your birthday.|Inviter venner til bursdagen din.}
M Liebe Freunde, am Samstag werde ich dreißig! Das möchte ich mit euch feiern. Kommt um 18 Uhr zu mir, Gartenstraße 5. Ich koche, und es gibt Kuchen. Bringt bitte etwas zu trinken mit. Schreibt mir bis Donnerstag, ob ihr kommt. Liebe Grüße, Tom
m {Dear friends, on Saturday I’m turning thirty! I’d like to celebrate with you. Come to my place at 6 pm, Gartenstraße 5. I’m cooking, and there’ll be cake. Please bring something to drink. Write to me by Thursday whether you’re coming. Love, Tom|Kjære venner, på lørdag fyller jeg tretti! Det vil jeg feire med dere. Kom hjem til meg klokka 18, Gartenstraße 5. Jeg lager mat, og det blir kake. Ta med noe å drikke. Skriv til meg innen torsdag om dere kommer. Hilsen Tom}
c {Occasion, day, time, place|Anledning, dag, tid, sted} ; {What should they bring?|Hva skal de ta med?} ; {Reply by when?|Svar innen når?} ; {Greeting and closing|Hilsen først og sist}
p Das möchte ich mit euch feiern. = {I’d like to celebrate that with you.|Det vil jeg feire med dere.} ; Bringt bitte … mit. = {Please bring …|Ta med …} ; Liebe Grüße = {Love, best wishes|Mange hilsener (uformelt, til venner)}
@ verspaetung | A1 | {Write to a friend that you will be late.|Skriv til en venn at du kommer for sent.}
M Hallo Mia, es tut mir leid, ich komme zwanzig Minuten später. Mein Bus hat Verspätung. Wartest du bitte im Café auf mich? Bis gleich! Jan
m {Hi Mia, I’m sorry, I’ll be twenty minutes late. My bus is delayed. Will you please wait for me in the café? See you in a bit! Jan|Hei Mia, beklager, jeg kommer tjue minutter for sent. Bussen min er forsinket. Kan du vente på meg på kafeen? Ses snart! Jan}
c {Apologise|Be om unnskyldning} ; {How much later?|Hvor mye senere?} ; {Reason|Grunn} ; {What should she do?|Hva skal hun gjøre?}
p Es tut mir leid. = {I’m sorry.|Beklager.} ; Ich komme später. = {I’ll be late.|Jeg kommer senere.} ; Bis gleich! = {See you in a bit!|Ses snart!}
@ wochenende | A2 | {Tell a friend about your last weekend.|Fortell en venn om forrige helg.}
M Lieber Ben, mein Wochenende war toll! Am Samstag bin ich mit Freunden an den See gefahren. Wir sind geschwommen und haben gegrillt. Leider hat es am Abend geregnet, deshalb sind wir früh nach Hause gegangen. Am Sonntag habe ich lange geschlafen und meine Oma besucht. Und was hast du gemacht? Viele Grüße, Leo
m {Dear Ben, my weekend was great! On Saturday I went to the lake with friends. We swam and had a barbecue. Unfortunately it rained in the evening, so we went home early. On Sunday I slept in and visited my grandma. And what did you do? Best wishes, Leo|Kjære Ben, helga mi var kjempefin! På lørdag dro jeg til innsjøen med venner. Vi svømte og grillet. Dessverre regnet det om kvelden, derfor dro vi tidlig hjem. På søndag sov jeg lenge og besøkte bestemoren min. Og hva gjorde du? Hilsen Leo}
c {Perfect tense: haben or sein?|Perfektum: haben eller sein?} ; {Participle at the end|Partisippet til slutt} ; {war and hatte|war og hatte} ; {A question to your friend|Et spørsmål til vennen}
p Am Samstag bin ich … gefahren. = {On Saturday I went …|På lørdag dro jeg …} ; Wir haben gegrillt. = {We had a barbecue.|Vi grillet.} ; deshalb = {so, therefore|derfor}
@ wohnungsanfrage | A2 | {Reply to a flat advert.|Svar på en boligannonse.}
M Sehr geehrte Frau Krüger, ich habe Ihre Anzeige gelesen und interessiere mich sehr für die Wohnung. Ich bin 31 Jahre alt, arbeite als Krankenpfleger und habe keine Haustiere. Wann kann ich die Wohnung besichtigen? Am besten passt es mir nach 17 Uhr. Außerdem möchte ich gern wissen, ob die Küche eingerichtet ist. Vielen Dank im Voraus. Mit freundlichen Grüßen, Daniel Okafor
m {Dear Mrs Krüger, I have read your advert and am very interested in the flat. I’m 31 years old, work as a nurse and have no pets. When can I view the flat? After 5 pm suits me best. I would also like to know whether the kitchen is fitted. Many thanks in advance. Yours sincerely, Daniel Okafor|Hei fru Krüger, jeg har lest annonsen din og er veldig interessert i leiligheten. Jeg er 31 år gammel, jobber som sykepleier og har ingen husdyr. Når kan jeg se leiligheten? Det passer best etter klokka 17. Jeg vil også gjerne vite om kjøkkenet er innredet. Takk på forhånd. Vennlig hilsen Daniel Okafor}
c {Sehr geehrte … and Sie|Sehr geehrte … og Sie} ; {Who are you?|Hvem er du?} ; {Ask for a viewing|Spør om visning} ; {One indirect question with ob|Et indirekte spørsmål med ob}
p Ich interessiere mich für … = {I’m interested in …|Jeg er interessert i …} ; Wann kann ich … besichtigen? = {When can I view …?|Når kan jeg se …?} ; Mit freundlichen Grüßen = {Yours sincerely|Med vennlig hilsen}
@ krankmeldung | A2 | {Tell your boss that you are ill.|Gi beskjed til sjefen om at du er syk.}
M Sehr geehrter Herr Busch, leider bin ich krank und kann heute nicht zur Arbeit kommen. Ich habe Fieber und gehe um zehn Uhr zum Arzt. Danach schicke ich Ihnen die Krankmeldung. Die Liste für Frau Roth liegt auf meinem Schreibtisch. Mit freundlichen Grüßen, Elif Kaya
m {Dear Mr Busch, unfortunately I’m ill and can’t come to work today. I have a temperature and am going to the doctor at ten. After that I’ll send you the sick note. The list for Mrs Roth is on my desk. Yours sincerely, Elif Kaya|Hei herr Busch, dessverre er jeg syk og kan ikke komme på jobb i dag. Jeg har feber og skal til legen klokka ti. Etterpå sender jeg deg sykmeldingen. Lista til fru Roth ligger på skrivebordet mitt. Vennlig hilsen Elif Kaya}
c {Say what is wrong, briefly|Si kort hva som er galt} ; {When do you know more?|Når vet du mer?} ; {Is something urgent?|Er det noe som haster?} ; {Formal closing|Formell avslutning}
p Leider bin ich krank. = {Unfortunately I’m ill.|Dessverre er jeg syk.} ; Ich schicke Ihnen … = {I’ll send you …|Jeg sender deg …}
@ termin-absagen | A2 | {Cancel an appointment and ask for a new one.|Avlys en time og be om en ny.}
M Sehr geehrte Damen und Herren, leider kann ich meinen Termin am Dienstag um neun Uhr nicht wahrnehmen, weil ich arbeiten muss. Haben Sie vielleicht in der nächsten Woche nachmittags etwas frei? Ich bin telefonisch unter 0171 5523 erreichbar. Vielen Dank für Ihr Verständnis. Mit freundlichen Grüßen, Marta Silva
m {Dear Sir or Madam, unfortunately I can’t keep my appointment on Tuesday at nine because I have to work. Do you perhaps have something free in the afternoon next week? I can be reached by phone on 0171 5523. Thank you for your understanding. Yours faithfully, Marta Silva|Hei, dessverre kan jeg ikke komme til timen min på tirsdag klokka ni fordi jeg må jobbe. Har dere kanskje noe ledig en ettermiddag neste uke? Jeg kan nås på telefon 0171 5523. Takk for forståelsen. Vennlig hilsen Marta Silva}
c {Which appointment?|Hvilken time?} ; {Reason with weil – verb at the end|Grunn med weil – verbet til slutt} ; {Suggest a new time|Foreslå et nytt tidspunkt} ; {How can they reach you?|Hvordan kan de nå deg?}
p Leider kann ich … nicht wahrnehmen. = {Unfortunately I can’t keep …|Dessverre kan jeg ikke komme til …} ; Vielen Dank für Ihr Verständnis. = {Thank you for your understanding.|Takk for forståelsen.}
@ besprechung | B1 | {Tell your colleagues that a meeting has to be moved.|Gi kollegene beskjed om at et møte må flyttes.}
M Liebe Kolleginnen und Kollegen, unsere Besprechung am Dienstag müssen wir leider verschieben, weil Frau Roth krank ist und uns die neuen Zahlen noch fehlen. Passt es euch am Donnerstag um 10 Uhr oder am Freitag um 14 Uhr besser? Bitte gebt mir bis morgen Mittag Bescheid. Den Raum reserviere ich dann sofort. Danke für euer Verständnis und viele Grüße, Milan
m {Dear colleagues, unfortunately we have to postpone our meeting on Tuesday because Mrs Roth is ill and we still don’t have the new figures. Does Thursday at 10 or Friday at 2 pm suit you better? Please let me know by noon tomorrow. I’ll book the room right away then. Thanks for your understanding and best wishes, Milan|Kjære kolleger, vi må dessverre flytte møtet på tirsdag, fordi fru Roth er syk og vi fortsatt mangler de nye tallene. Passer det best på torsdag klokka 10 eller fredag klokka 14? Gi meg beskjed innen i morgen klokka tolv. Da reserverer jeg rommet med en gang. Takk for forståelsen, og hilsen Milan}
c {Which meeting?|Hvilket møte?} ; {Reason with weil|Grunn med weil} ; {Two suggestions|To forslag} ; {Reply by when?|Svar innen når?}
p Wir müssen … verschieben. = {We have to postpone …|Vi må flytte …} ; Passt es euch am …? = {Does … suit you?|Passer det for dere på …?} ; Bitte gebt mir Bescheid. = {Please let me know.|Gi meg beskjed.}
@ fristverlaengerung | B1 | {Ask an office for more time.|Be et kontor om mer tid.}
M Sehr geehrte Damen und Herren, am 4. April habe ich Ihr Schreiben (Aktenzeichen 22/418) erhalten. Darin bitten Sie mich, den ausgefüllten Antrag bis zum 20. April einzureichen. Leider fehlt mir noch eine Bescheinigung meines früheren Arbeitgebers, die ich bereits angefordert habe. Ich bitte Sie deshalb, die Frist bis zum 10. Mai zu verlängern. Könnten Sie mir das bitte kurz bestätigen? Mit freundlichen Grüßen, Amara Diallo
m {Dear Sir or Madam, on 4 April I received your letter (reference 22/418). In it you ask me to hand in the completed application by 20 April. Unfortunately I am still missing a certificate from my former employer, which I have already requested. I therefore ask you to extend the deadline to 10 May. Could you please confirm this briefly? Yours faithfully, Amara Diallo|Hei, 4. april fikk jeg brevet deres (saksnummer 22/418). Der ber dere meg levere den utfylte søknaden innen 20. april. Dessverre mangler jeg fortsatt en bekreftelse fra min tidligere arbeidsgiver, som jeg allerede har bedt om. Jeg ber derfor om at fristen blir forlenget til 10. mai. Kunne dere bekrefte det kort? Vennlig hilsen Amara Diallo}
c {Reference and date of the letter|Saksnummer og brevets dato} ; {Why do you need more time?|Hvorfor trenger du mer tid?} ; {New date|Ny dato} ; {Ask for confirmation|Be om bekreftelse}
p Aktenzeichen = {reference number|saksnummer} ; die Frist verlängern = {to extend the deadline|å forlenge fristen} ; Leider fehlt mir noch … = {Unfortunately I’m still missing …|Dessverre mangler jeg fortsatt …}
@ heizung | B1 | {Report a defect in the flat to the landlord.|Meld fra om en feil i leiligheten til utleieren.}
M Sehr geehrter Herr Albrecht, seit Montag funktioniert die Heizung in meiner Wohnung (2. Stock links) nicht mehr. Im Schlafzimmer sind es nur noch 14 Grad. Ich habe bereits versucht, die Heizkörper zu entlüften, leider ohne Erfolg. Ich bitte Sie, so schnell wie möglich einen Handwerker zu schicken, spätestens bis Donnerstag. Ich bin jeden Tag ab 15 Uhr zu Hause. Sollte die Reparatur länger dauern, müsste ich die Miete mindern. Mit freundlichen Grüßen, Priya Nair
m {Dear Mr Albrecht, the heating in my flat (2nd floor left) has not been working since Monday. It’s only 14 degrees in the bedroom. I’ve already tried to bleed the radiators, unfortunately without success. Please send a tradesman as soon as possible, by Thursday at the latest. I’m at home every day from 3 pm. If the repair takes longer, I would have to reduce the rent. Yours sincerely, Priya Nair|Hei herr Albrecht, siden mandag har ikke varmen i leiligheten min (3. etasje til venstre) virket. På soverommet er det bare 14 grader. Jeg har allerede prøvd å lufte radiatorene, dessverre uten hell. Jeg ber deg sende en håndverker så snart som mulig, senest innen torsdag. Jeg er hjemme hver dag fra klokka 15. Hvis reparasjonen tar lenger tid, må jeg redusere husleia. Vennlig hilsen Priya Nair}
c {What, where, since when?|Hva, hvor, siden når?} ; {What have you tried?|Hva har du prøvd?} ; {A clear deadline|En tydelig frist} ; {When are you at home?|Når er du hjemme?}
p Seit … funktioniert … nicht mehr. = {… has not been working since …|… har ikke virket siden …} ; Ich bitte Sie, … zu … = {I ask you to …|Jeg ber deg om å …} ; spätestens bis = {by … at the latest|senest innen}
@ reklamation | B1 | {Complain about something you bought online.|Klag på noe du har kjøpt på nett.}
M Sehr geehrte Damen und Herren, am 3. Mai habe ich bei Ihnen eine Kaffeemaschine bestellt (Bestellnummer 88213). Das Paket ist gestern angekommen, aber das Gerät ist beschädigt: Der Wassertank hat einen Riss. Fotos finden Sie im Anhang. Ich möchte die Maschine umtauschen. Bitte schicken Sie mir ein Etikett für die Rücksendung und teilen Sie mir mit, wann ich mit dem Ersatz rechnen kann. Mit freundlichen Grüßen, Oskar Lind
m {Dear Sir or Madam, on 3 May I ordered a coffee machine from you (order number 88213). The parcel arrived yesterday, but the device is damaged: the water tank has a crack. You’ll find photos attached. I’d like to exchange the machine. Please send me a label for the return and let me know when I can expect the replacement. Yours faithfully, Oskar Lind|Hei, 3. mai bestilte jeg en kaffemaskin hos dere (ordrenummer 88213). Pakken kom i går, men apparatet er skadet: Vanntanken har en sprekk. Dere finner bilder i vedlegget. Jeg vil gjerne bytte maskinen. Send meg en returlapp og gi meg beskjed om når jeg kan regne med en ny. Vennlig hilsen Oskar Lind}
c {Date and order number|Dato og ordrenummer} ; {Describe the problem precisely|Beskriv problemet nøyaktig} ; {What do you want: exchange, repair, money?|Hva vil du: bytte, reparasjon, penger?} ; {Attachment mentioned|Vedlegg nevnt}
p Das Gerät ist beschädigt. = {The device is damaged.|Apparatet er skadet.} ; Ich möchte … umtauschen. = {I’d like to exchange …|Jeg vil gjerne bytte …} ; Fotos finden Sie im Anhang. = {You’ll find photos attached.|Bilder finner dere i vedlegget.}
@ feste | B1 | {Describe a celebration in your country.|Beskriv en høytid i landet ditt.}
M In Norwegen ist der 17. Mai der wichtigste Feiertag. An diesem Tag wurde 1814 die Verfassung unterschrieben. Schon am Morgen ziehen die Schulkinder mit Fahnen durch die Straßen, während die Erwachsenen am Rand stehen und „Hurra“ rufen. Viele tragen eine Tracht, die „Bunad“ heißt. Obwohl es im Mai oft noch kühl ist, essen alle Eis. Mir gefällt besonders, dass es ein Fest der Kinder ist und keine Militärparade.
m {In Norway 17 May is the most important public holiday. On this day in 1814 the constitution was signed. In the morning the schoolchildren walk through the streets with flags while the adults stand at the side shouting “hurra”. Many wear a traditional costume called “bunad”. Although it’s often still cool in May, everyone eats ice cream. What I particularly like is that it’s a children’s festival and not a military parade.|I Norge er 17. mai den viktigste høytidsdagen. Denne dagen i 1814 ble grunnloven underskrevet. Allerede om morgenen går skolebarna med flagg gjennom gatene, mens de voksne står langs veien og roper «hurra». Mange har på seg en drakt som heter «bunad». Selv om det ofte fortsatt er kjølig i mai, spiser alle is. Jeg liker spesielt at det er barnas fest og ikke en militærparade.}
c {When and why is it celebrated?|Når og hvorfor feires den?} ; {One relative clause|En relativsetning} ; {One sentence with obwohl or während|En setning med obwohl eller während} ; {Your own opinion|Din egen mening}
p An diesem Tag … = {On this day …|Denne dagen …} ; Mir gefällt besonders, dass … = {I particularly like that …|Jeg liker spesielt at …} ; eine Tracht = {a traditional costume|en folkedrakt}
@ dank | B1 | {Thank your host family after a visit.|Takk vertsfamilien etter et besøk.}
M Liebe Familie Hoffmann, nun bin ich wieder zu Hause, aber in Gedanken sitze ich noch an eurem Küchentisch. Ich möchte mich ganz herzlich für die schöne Woche bedanken. Besonders gefreut habe ich mich über den Ausflug in den Harz, obwohl ich danach zwei Tage Muskelkater hatte! Dank euch spreche ich jetzt viel sicherer Deutsch. Ich würde mich sehr freuen, wenn ihr mich im Sommer in Bergen besucht. Dann zeige ich euch, was richtiger Regen ist. Herzliche Grüße, eure Ingrid
m {Dear Hoffmann family, I’m back home now, but in my thoughts I’m still sitting at your kitchen table. I’d like to thank you very much for the lovely week. I was especially pleased about the trip to the Harz mountains, although I had sore muscles for two days afterwards! Thanks to you I now speak German much more confidently. I’d be very happy if you visited me in Bergen in the summer. Then I’ll show you what real rain is. Warm regards, Ingrid|Kjære familien Hoffmann, nå er jeg hjemme igjen, men i tankene sitter jeg fortsatt ved kjøkkenbordet deres. Jeg vil takke så hjertelig for den fine uka. Jeg satte spesielt pris på utflukten til Harz, selv om jeg var støl i to dager etterpå! Takket være dere snakker jeg nå tysk med mye større sikkerhet. Jeg ville bli veldig glad hvis dere besøkte meg i Bergen til sommeren. Da skal jeg vise dere hva ordentlig regn er. Hjertelig hilsen Ingrid}
c {Thanks for something specific|Takk for noe bestemt} ; {A memory|Et minne} ; {An invitation back with würde|En invitasjon tilbake med würde} ; {Warm tone|Varm tone}
p Ich möchte mich herzlich bedanken für … = {I’d like to thank you warmly for …|Jeg vil takke hjertelig for …} ; Ich würde mich freuen, wenn … = {I’d be happy if …|Jeg ville bli glad hvis …} ; Dank euch … = {Thanks to you …|Takket være dere …}
@ homeoffice | B2 | {Write a comment: Should working from home be a right?|Skriv en kommentar: Bør hjemmekontor være en rettighet?}
M Seit der Pandemie wird darüber gestritten, ob Beschäftigte ein Recht auf Arbeit von zu Hause haben sollten. Dafür spricht zunächst die gewonnene Zeit: Wer nicht pendelt, hat mehr Kraft für Familie und Arbeit. Zudem entlastet es den Verkehr. Dagegen lässt sich einwenden, dass viele Ideen gerade im zufälligen Gespräch entstehen. Außerdem gilt der Vorteil nur für einen Teil der Menschen; eine Krankenpflegerin kann ihre Patienten nicht am Küchentisch versorgen. Meines Erachtens wäre ein allgemeines Recht deshalb schwer zu begründen. Sinnvoller fände ich es, wenn Arbeitgeber eine Ablehnung begründen müssten. So blieben die Betriebe beweglich, ohne dass Beschäftigte von der Laune ihrer Vorgesetzten abhängig wären.
m {Since the pandemic people have been arguing about whether employees should have a right to work from home. In favour, first of all, is the time gained: those who don’t commute have more energy for family and work. It also relieves the traffic. Against this one can object that many ideas arise precisely in chance conversations. Moreover, the advantage only applies to some people; a nurse can’t look after her patients at the kitchen table. In my opinion a general right would therefore be hard to justify. I would find it more sensible if employers had to give reasons for a refusal. That way companies would remain flexible without employees depending on the mood of their superiors.|Siden pandemien har det vært strid om hvorvidt ansatte bør ha rett til å jobbe hjemmefra. For dette taler først og fremst tiden man vinner: Den som ikke pendler, har mer krefter til familie og arbeid. Dessuten avlaster det trafikken. Mot dette kan man innvende at mange ideer oppstår nettopp i tilfeldige samtaler. Fordelen gjelder dessuten bare en del av folk; en sykepleier kan ikke ta seg av pasientene ved kjøkkenbordet. Etter min mening ville en generell rett derfor være vanskelig å begrunne. Jeg synes det ville være mer fornuftig om arbeidsgivere måtte begrunne et avslag. Da ville bedriftene forbli fleksible uten at de ansatte var avhengige av humøret til sjefen.}
c {Introduce the topic|Presenter temaet} ; {At least one argument for and against|Minst ett argument for og imot} ; {Your opinion with reasons|Din mening med begrunnelse} ; {Linking words: zudem, dagegen, deshalb|Bindeord: zudem, dagegen, deshalb}
p Dafür spricht … = {An argument for it is …|For dette taler …} ; Dagegen lässt sich einwenden, dass … = {Against this one can object that …|Mot dette kan man innvende at …} ; Meines Erachtens … = {In my opinion …|Etter min mening …}
@ bewerbung | B2 | {Write a short cover letter.|Skriv en kort søknad.}
M Sehr geehrte Frau Dr. Lang, mit großem Interesse habe ich Ihre Anzeige für die Stelle als Projektassistentin gelesen. In meiner jetzigen Position bei einem Verkehrsbetrieb koordiniere ich nicht nur die Termine von drei Teams, sondern bereite auch die Berichte für die Geschäftsleitung vor. Dabei habe ich gelernt, auch unter Zeitdruck den Überblick zu behalten. Neben Deutsch spreche ich fließend Englisch und Norwegisch. An Ihrem Unternehmen reizt mich besonders die Verbindung von Technik und Umweltschutz. Ich könnte zum ersten September beginnen und würde mich über eine Einladung zum Gespräch sehr freuen. Mit freundlichen Grüßen, Helena Moe
m {Dear Dr Lang, I read your advertisement for the position of project assistant with great interest. In my current position at a transport company I not only coordinate the schedules of three teams but also prepare the reports for the management. In doing so I have learned to keep an overview even under time pressure. Besides German I speak fluent English and Norwegian. What particularly attracts me to your company is the combination of technology and environmental protection. I could start on the first of September and would be very pleased to be invited for an interview. Yours sincerely, Helena Moe|Kjære dr. Lang, jeg har med stor interesse lest annonsen deres for stillingen som prosjektassistent. I min nåværende stilling i et trafikkselskap koordinerer jeg ikke bare timeplanene til tre team, men utarbeider også rapportene til ledelsen. Der har jeg lært å holde oversikten også under tidspress. Ved siden av tysk snakker jeg flytende engelsk og norsk. Det som spesielt frister meg ved firmaet deres, er kombinasjonen av teknikk og miljøvern. Jeg kunne begynne første september og ville sette stor pris på å bli invitert til en samtale. Vennlig hilsen Helena Moe}
c {Which job, where seen?|Hvilken stilling, hvor sett?} ; {Concrete example of your work|Konkret eksempel fra jobben} ; {Why this company?|Hvorfor dette firmaet?} ; {Start date and closing|Startdato og avslutning}
p Mit großem Interesse habe ich … gelesen. = {I read … with great interest.|Jeg har med stor interesse lest …} ; nicht nur …, sondern auch … = {not only … but also …|ikke bare …, men også …} ; An Ihrem Unternehmen reizt mich … = {What attracts me to your company is …|Det som frister meg ved firmaet deres, er …}
@ protokoll | B2 | {Write short minutes of a meeting.|Skriv et kort møtereferat.}
M Protokoll der Teambesprechung vom 12. März. Anwesend: Roth, Busch, Kaya, Lind. 1. Umzug der Abteilung: Der Umzug wird auf den 20. April verschoben, da die neuen Möbel später geliefert werden. Herr Busch informiert die Hausverwaltung bis Freitag. 2. Urlaubsplanung: Alle tragen ihre Wünsche bis zum 31. März in den Kalender ein. 3. Kundenfest: Es wurde beschlossen, das Fest im Hof stattfinden zu lassen. Offen ist noch, wer die Getränke bestellt. Die nächste Besprechung findet am 26. März um 10 Uhr statt.
m {Minutes of the team meeting of 12 March. Present: Roth, Busch, Kaya, Lind. 1. Department move: the move is postponed to 20 April, as the new furniture will be delivered later. Mr Busch will inform the property management by Friday. 2. Holiday planning: everyone enters their wishes in the calendar by 31 March. 3. Customer party: it was decided to hold the party in the courtyard. It is still open who will order the drinks. The next meeting will take place on 26 March at 10 am.|Referat fra teammøtet 12. mars. Til stede: Roth, Busch, Kaya, Lind. 1. Flytting av avdelingen: Flyttingen utsettes til 20. april, siden de nye møblene blir levert senere. Herr Busch informerer eiendomsforvaltningen innen fredag. 2. Ferieplanlegging: Alle fører ønskene sine inn i kalenderen innen 31. mars. 3. Kundefest: Det ble besluttet å holde festen i bakgården. Det er fortsatt åpent hvem som bestiller drikke. Neste møte finner sted 26. mars klokka 10.}
c {Date, people present|Dato, hvem som var til stede} ; {Who does what by when?|Hvem gjør hva innen når?} ; {Passive: wird verschoben, wurde beschlossen|Passiv: wird verschoben, wurde beschlossen} ; {Open questions|Åpne spørsmål}
p Es wurde beschlossen, … = {It was decided …|Det ble besluttet …} ; bis zum 31. März = {by 31 March|innen 31. mars} ; findet … statt = {takes place …|finner sted …}
@ leserbrief | C1 | {Write a letter to the editor about a topic that annoys you.|Skriv et leserbrev om noe som irriterer deg.}
M Zu Ihrem Artikel „Smartphones raus aus der Schule“ vom 4. Juni. So verständlich der Wunsch nach Ruhe im Klassenzimmer auch ist, ein generelles Verbot greift zu kurz. Zwar zeigen einige Studien, dass Jugendliche sich ohne Gerät besser konzentrieren, doch lernen sie dadurch keineswegs, mit ihm umzugehen. Wer Schwimmen lehren will, lässt schließlich auch nicht das Wasser ab. Sinnvoller wäre es, klare Zeiten zu vereinbaren und die verbleibende Nutzung zum Thema des Unterrichts zu machen: Woher stammt eine Meldung? Wer verdient an meiner Aufmerksamkeit? Dass dafür ausgebildete Lehrkräfte fehlen, ist das eigentliche Problem. Darüber hätte ich in Ihrem ansonsten lesenswerten Beitrag gern mehr erfahren. Carla Brinkmann, Oldenburg
m {Re your article “Smartphones out of school” of 4 June. Understandable as the wish for quiet in the classroom is, a general ban falls short. Admittedly some studies show that young people concentrate better without a device, but that by no means teaches them to handle it. After all, if you want to teach swimming you don’t drain the water. It would make more sense to agree on clear times and to make the remaining use a topic of the lessons: where does a report come from? Who earns money from my attention? That trained teachers for this are lacking is the real problem. I would have liked to learn more about that in your otherwise readable article. Carla Brinkmann, Oldenburg|Til artikkelen deres «Smarttelefoner ut av skolen» 4. juni. Hvor forståelig ønsket om ro i klasserommet enn er, er et generelt forbud for snevert. Riktignok viser noen studier at ungdom konsentrerer seg bedre uten mobil, men de lærer på ingen måte å håndtere den av det. Den som vil lære bort svømming, tapper jo heller ikke ut vannet. Det ville være mer fornuftig å avtale klare tider og gjøre den gjenværende bruken til tema i undervisningen: Hvor kommer en melding fra? Hvem tjener på oppmerksomheten min? At det mangler lærere med opplæring i dette, er det egentlige problemet. Det skulle jeg gjerne ha fått vite mer om i den ellers leseverdige artikkelen. Carla Brinkmann, Oldenburg}
c {Refer to the article|Vis til artikkelen} ; {Concede, then refute: zwar … doch|Innrøm, så tilbakevis: zwar … doch} ; {A picture or comparison|Et bilde eller en sammenligning} ; {A constructive proposal|Et konstruktivt forslag}
p So verständlich … auch ist, … = {Understandable as … is, …|Hvor forståelig … enn er, …} ; greift zu kurz = {falls short|er for snevert} ; keineswegs = {by no means|på ingen måte}
`;
/** Model text → writing task of a topic world (culture.ts) it belongs to. */
const WORLD_TASKS: Record<string, string> = {
  wohnungsanfrage: 'Reply to an advert', heizung: 'Defect report', bewerbung: 'Cover letter', besprechung: 'Email to the team', krankmeldung: 'Sick note', reklamation: 'Complaint',
  verspaetung: 'Message to a friend', feste: 'A celebration from home', einladung: 'Invitation', fristverlaengerung: 'Asking for an extension',
};
function worldTask(title: string): string {
  const hit = WORLDS.flatMap((w) => w.writingTasks).find((t) => loc(t.title, 'en') === title);
  if (!hit) throw new ContentError(`Schreibaufgabe „${title}“ fehlt in den Themenwelten`);
  return hit.task;
}
export const writingModels: WritingModel[] = WRITING.split(/^@ /m).slice(1).map((block) => {
  const [head, ...body] = rows(block);
  const [id, level, task] = split(head!, '|').map((x) => x.trim()) as [string, Level, string];
  const get = (k: string): string => {
    const l = body.find((x) => x.startsWith(`${k} `));
    if (!l) throw new ContentError(`Schreibaufgabe ${id}: „${k}“ fehlt`);
    return l.slice(2).trim();
  };
  return {
    id, level, tasks: [dual(task), ...(WORLD_TASKS[id] ? [worldTask(WORLD_TASKS[id]!)] : [])], model: get('M'), modelDe: dual(get('m')),
    checklist: split(get('c'), ';').map(dual),
    phrases: split(get('p'), ';').map((x) => eq(x)).map(([a, b]) => [a, dual(b)] as [string, string]),
  };
});
