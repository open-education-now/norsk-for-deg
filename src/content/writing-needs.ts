/**
 * What the app can recognise by itself in a text written without AI (1.6.0): one line per task, one part per checklist item
 * (same order as in writing.ts). „a|b“ = one of these words, „&“ = both groups, „*“ = any ending, „#“ = a number,
 * „-“ = the learner checks this item. Every pattern must find the model text (tests/unit/writing-check.test.ts).
 */
export const WRITING_NEEDS_NO = `
presentasjon ; hei|hallo|heisann|god dag|god morgen|god kveld ; heter|navnet mitt & fra & bor ; jobber|arbeider|studerer|student*|utdann*|går på|pensjonist|arbeidsledig|yrke* ; - ; -
dagen-min ; klokka|klokken|kl ; først|så|etterpå|deretter|til slutt ; - ; - ; -
familien-min ; min|mi|mitt|mine|vår|vårt|våre ; år ; to|tre|fire|fem|mange|# & barn|brødre|søstre|søsken|døtre|sønner|foreldre* ; bor
forsinket ; hei|hallo|kjære ; beklager|unnskyld|sorry|lei for ; minutt*|time*|senere|forsinket|klokka|klokken ; hilsen|mvh|vi ses|vi sees|ha det
helgen ; var|gikk|spiste|lagde|besøkte|så|dro|sov|hadde|kjøpte|leste|traff|møtte|kjørte|jobbet|trente ; lørdag*|søndag*|fredag*|kvelden|morgenen|etterpå|deretter ; - ; det var
visning ; annonse* ; jeg er|jeg heter|jobber|studerer|røyker ; ledig ; visning* ; hilsen|mvh
varmtvann ; vann*|varmtvann* & siden|i går|i dag|begynte|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag|dager ; leilighet*|adresse*|gata|gate*|vei*|etasje* ; rørlegger*|reparer*|fikse|ordne|komme|sende ; fordi & ikke ; takk & hilsen|mvh
avlyse-lege ; time* & mandag|tirsdag|onsdag|torsdag|fredag|klokka|klokken|kl ; kan ikke|kan jeg ikke|kan dessverre ikke|må avlyse|må jeg avlyse|må dessverre avlyse|avbestille ; ny time|annen time|nytt tidspunkt|ledig time ; hilsen|mvh
hjemmekontor ; - ; fordel*|ulempe*|positivt|negativt ; dessuten|på den andre siden|derfor|derimot|likevel|i tillegg|på den ene siden ; mening|synes|mener|syn ; -
soknad ; annonse*|stillingsannonse*|utlysning* ; utdann*|erfaring|fagbrev ; - ; intervju*|samtale*|høre fra ; hilsen
motereferat ; hei|kjære|hallo ; ble|bestemte|vedtok|besluttet ; ansvar*|tar seg av|skal ; neste møte|møtes|møte igjen ; beskjed|si fra|ta kontakt
ovn ; leier|bor|leilighet* ; ovn*|varme*|radiator* & siden|i går|dager|uke|uker ; har sjekket|har prøvd|prøvde|sjekket|skrudd|forsøkt ; komme|se på|sende & hjemme|passer|klokka|klokken|dag|ettermiddag* ; takk & hilsen|mvh
sykemelding ; hei|kjære|hallo ; syk|feber|vondt|forkjølet|dårlig|hodepine|influensa ; kommer ikke|ikke komme|ikke på jobb|kan ikke jobbe|blir hjemme ; i morgen|senere|etterpå|legen|sier fra|gir beskjed|gi beskjed ; hilsen|mvh
avlyse-tannlege ; torsdag & klokka|klokken|kl|time* ; avlyse|kan ikke|kan jeg ikke|kan dessverre ikke|avbestille ; ny time|ledig time|annen time|nytt tidspunkt ; jeg kan|passer ; hilsen|mvh
reklamasjon ; bestilte|kjøpte|bestilt|kjøpt & ordrenummer*|bestillingsnummer*|# ; ikke|ødelagt|feil|virker|lyd* ; pengene|nytt par|nye|bytte|returnere|erstatning ; kan dere|kunne dere|kan du|vennligst ; hilsen
takk-for-sist ; takk for sist ; hyggelig*|nydelig*|godt|gøy|fin|fint|koselig*|kjempe* ; takk for at|invitasjon*|inviterte|invitert ; klem|hilsen|neste gang|komme til
hoytider ; - ; mens|akkurat som|begge|like|forskjellig*|i motsetning ; - ; synes|mener|mening|liker|best
brev-kommunen ; brev* ; forstår ikke|forstår jeg ikke|skjønner ikke|usikker|vet ikke ; hvilke*|hva|når|frist* ; hilsen|mvh & takk|setter pris
`;
