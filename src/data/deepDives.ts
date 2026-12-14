export interface ModuleDeepDive {
  moduleId: string;
  title: string;
  whyItWorks: string;
  mentalModel: string;
  commonTraps: { mistake: string; fix: string; reason: string }[];
  culturalContext: string;
}

/**
 * Rich linguistic explanations paired with each of the 8 curriculum modules
 * so learners understand the underlying grammar, sound changes, and pragmatics
 * rather than memorizing bare surface rules.
 */
export const MODULE_DEEP_DIVES: Record<string, ModuleDeepDive> = {
  m1: {
    moduleId: 'm1',
    title: 'Why Stress & Glottal Stops Matter More Than Accent Marks',
    whyItWorks:
      'Tagalog is a syllable-timed Austronesian language with only five vowel phonemes (/a, e, i, o, u/). Because vowels never reduce to an English "uh" (schwa), syllable length (stress) and the glottal stop (a brief closure of the vocal cords, like the catch in English "uh-oh") carry lexical contrast. Writing systems omit diacritics because native speakers infer stress from context, but learners who internalize stress patterns early avoid confusing dozens of everyday pairs (búhay/buháy, bása/basâ, búkas/bukás).',
    mentalModel:
      'Treat the glottal stop as a real, invisible consonant at the end of words marked with grave (à) or circumflex (â). That explains why "bátà" + "-ng" stays "bátang" smoothly, and why "mag-" + "aral" needs a hyphen ("mag-aral")—that hyphen represents the real glottal consonant starting "aral"!',
    commonTraps: [
      {
        mistake: 'Pronouncing "kain" as 1 syllable ("cane") or "tao" as "tau"',
        fix: 'Separate every adjacent vowel cleanly: KA-in, TA-o, ba-BA-e, ku-MA-in.',
        reason: 'In Tagalog, two written vowels belong to two separate syllables unless one is written with y/w (like "ay", "aw").',
      },
      {
        mistake: 'Putting "po" at the start of a sentence ("Po salamat")',
        fix: 'Place "po" in second position ("Salamat po", "Magandang umaga po", "Hindi ko po alam").',
        reason: '"po" is a Wackernagel (second-position) enclitic—it always leans on the first stressed word or phrase.',
      },
    ],
    culturalContext:
      'Using "po" and addressing older service staff/strangers as "Ate" (older sister) or "Kuya" (older brother) isn\'t stiff formality—it is relational warmth ("paggalang"). It signals that you view the person as part of an extended community rather than a transactional stranger.',
  },
  m2: {
    moduleId: 'm2',
    title: 'Symmetrical Alignment: Why Tagalog Has No "Subject" Like English',
    whyItWorks:
      'English uses fixed word order (Subject → Verb → Object) to tell you who did what. Tagalog is predicate-initial and uses case-marking particles (Ang / Ng / Sa) instead. Rather than having a rigid "active vs. passive" voice, Tagalog uses a Philippine-type symmetrical voice system: the Emerald "ang/si" phrase simply spotlights whichever participant (actor, object, location, or beneficiary) the verb affix has selected as the sentence\'s specific, definite Topic.',
    mentalModel:
      'Think of "ang/si" as a camera spotlight, NOT as "the doer". Whoever stands in the Emerald spotlight MUST be definite ("the mango", "Maria", "I"), while Sky Blue "ng/ni" covers everything outside the spotlight—both indefinite objects ("ng kape" = some coffee) and non-focus doers ("ni Tatay" = by Dad).',
    commonTraps: [
      {
        mistake: 'Saying "Gusto ako ng kape" or "Alam ako"',
        fix: 'Use Ng-pronouns with pseudo-verbs: "Gusto ko ng kape", "Alam ko", "Kailangan mo".',
        reason: 'Modal pseudo-verbs (gusto, ayaw, kailangan, alam) evolved from noun-like predicates ("my desire is..."), so the experiencer takes the possessive Ng-set.',
      },
      {
        mistake: 'Using "tayo" when telling a waiter "We want water"',
        fix: 'Use exclusive "kami" ("Gusto po namin ng tubig" / "Aalis na kami") when the listener is NOT part of your group.',
        reason: 'Inclusive "tayo / natin" invites the listener in; exclusive "kami / namin" politely excludes the listener.',
      },
    ],
    culturalContext:
      'Notice Tagalog pronouns have zero grammatical gender ("siya" = he/she; "anak" = son/daughter; "asawa" = husband/wife). That is why Filipinos speaking English sometimes swap "he" and "she"—their native mental grammar naturally prioritizes relationship and inclusivity over gender.',
  },
  m3: {
    moduleId: 'm3',
    title: 'Aspect Over Tense & The Logic of CV Reduplication',
    whyItWorks:
      'English verbs encode WHEN something happened relative to now (past / present / future) plus person agreement (eat / eats). Tagalog drops person agreement completely and encodes ASPECT: (1) Has the action BEGUN yet? and (2) Is the action still UNFINISHED/OPEN? That creates a razor-clean 2×2 matrix driven by just two tools: m→n (begun) and CV reduplication (unfinished/open).',
    mentalModel:
      'CV Reduplication (repeating the first consonant + vowel of the root, like ka-kain, lu-luto, tu-tulog) visually represents an OPEN, unfolding timeline—which is why it appears in BOTH Ongoing ("kumakain", "nagluluto") AND Future ("kakain", "magluluto"), and NEVER in Completed ("kumain", "nagluto")!',
    commonTraps: [
      {
        mistake: 'Keeping "-um-" in future verbs (*kumakain bukas / *pumupunta bukas)',
        fix: 'Drop "-um-" completely for Contemplated aspect: "kakain bukas", "pupunta bukas", "iinom mamaya".',
        reason: '-um- only marks realis/infinitive initiation; future -um- verbs strip the infix and leave pure CV reduplication.',
      },
      {
        mistake: 'Confusing when a root takes "-um-" vs. "mag-"',
        fix: 'Rule of thumb: "-um-" tends toward natural/internal/inward actions (kain, inom, uwi, punta, bili); "mag-" tends toward deliberate, outward, or multi-step actions (luto, aral, linis, trabaho, bayad).',
        reason: 'Many roots even accept BOTH with a subtle nuance shift (e.g., "bumili" = buy vs. "magbili" = sell; "pumasok" = enter vs. "magpasok" = bring something in).',
      },
    ],
    culturalContext:
      'Once you notice the M→N flip and CV reduplication, you can conjugate even brand-new English loanwords in Manila conversation on the fly: "mag-chat → nag-chat → nagcha-chat → magcha-chat"!',
  },
  m4: {
    moduleId: 'm4',
    title: 'Why Native Speakers Prefer Object-Focus (-in, i-, -an) 70% of the Time',
    whyItWorks:
      'Textbooks often scare learners by calling "-in" verbs "passive voice", making "Kinain ko ang mangga" look like clunky English "The mango was eaten by me." In reality, Tagalog object-focus is NOT passive—it is the completely normal, direct way to talk about any SPECIFIC/DEFINITE object! Whenever the object has "the", "this", "my", or a name, native speakers automatically switch to -in / i- / -an.',
    mentalModel:
      'Check definiteness of the object:\n• Indefinite ("I ate a mango / some food") → Actor-Focus: "Kumain ako ng mangga."\n• Definite ("I ate THE mango / YOUR cake") → Object-Focus: "Kinain ko ang mangga."\nAlso remember 3 sound-change rules that explain almost every "irregular" verb:\n1) L/R/W/Y-initial roots flip infix -in- to prefix "ni-" (niluto, nilinis).\n2) Final "o" raises to "u" before a suffix (luto→lutuin, tanong→tanungin, tulong→tulungan).\n3) Unstressed middle vowels often syncopate (drop) before -in/-an: bilihin→bilhin, kuhain→kunin, gawain→gawin, bigayan→bigyan, tinginan→tingnan, bukasan→buksan!',
    commonTraps: [
      {
        mistake: 'Keeping "ako" with an object-focus verb ("*Kinain ako ang mangga")',
        fix: 'Flip the actor to the Ng-set ("ko, mo, niya, ni Maria") whenever the verb is -in, i-, or -an: "Kinain ko ang mangga."',
        reason: 'Because the verb affix now points the Emerald spotlight at the object, putting "ako" in Emerald makes YOU the thing being eaten!',
      },
      {
        mistake: 'Mixing up "ibigay" vs. "bigyan" or "ilagay" vs. "lagyan"',
        fix: 'i- spotlights the ITEM moved (Ibigay mo ang susi); -an spotlights the RECIPIENT/LOCATION (Bigyan mo ako ng tubig).',
        reason: 'i- tracks objects moving away from the actor; -an tracks surfaces, containers, destinations, and recipients.',
      },
    ],
    culturalContext:
      'Everyday Filipino questions almost always use Object-Focus: "Anong ginagawa mo?" (What are you doing?), "Anong kinakain mo?" (What are you eating?), "Sinabi niya..." (He said...). Using object-focus naturally is what makes locals say, "Whoa, your Tagalog sounds so authentic!"',
  },
  m5: {
    moduleId: 'm5',
    title: 'Enclitic Physics: Second-Position Gravity & Syllable Weight',
    whyItWorks:
      'Tagalog enclitics (na, pa, ba, po, lang, naman, pala, daw/raw, din/rin, muna, kaya, yata) are prosodically weightless particles that cannot carry independent stress—so they magnetically attach right after the FIRST stressed constituent of the clause. Even a negator ("hindi") or adverb ("lagi") pulls the entire cluster forward ("Hindi ko pa po alam").',
    mentalModel:
      'Visualize a conveyor belt right behind word #1 sorted by syllable weight:\n[1-syl pronouns: ka/ko/mo] → [na / pa] → [ba] → [din/daw / lang / po / naman / muna / pala] → [2-syl pronouns: ako/siya/tayo/sila].\nAnd for d→r harmony: vowels (a/e/i/o/u) plus semivowels (w/y) keep your tongue gliding, so "din/daw" smoothly tap into "rin/raw" ("ako rin", "pupunta raw", "ikaw rin").',
    commonTraps: [
      {
        mistake: 'Putting "ako" before "na" ("*Busog ako na") or "ka" after "ba" ("*Kumain na ba ka?")',
        fix: 'Short 1-syllable "ka/ko/mo" goes BEFORE "na/pa/ba"; 2-syllable "ako/siya/tayo" goes AFTER ("Busog na ako", "Kumain ka na ba?").',
        reason: 'Prosodic rhythm in Tagalog places monosyllabic pronouns inside the enclitic core and pushes disyllabic pronouns to its right edge.',
      },
      {
        mistake: 'Forgetting that "hindi" attracts pronouns ahead of the verb ("*Hindi kumain ako")',
        fix: 'Pull the pronoun right after "hindi": "Hindi ako kumain", "Hindi ko alam".',
        reason: 'Because "hindi" is now the first word of the clause, enclitic gravity pulls the pronoun directly behind it.',
      },
    ],
    culturalContext:
      'Without enclitics, Tagalog commands can sound abrupt. Adding "muna" (for now), "naman" (warmly), or "po" turns blunt orders into warm Filipino hospitality: compare "Upo!" (Sit!) vs. "Umupo ka muna!" (Have a seat first!).',
  },
  m6: {
    moduleId: 'm6',
    title: 'Dual Number Systems & Relational Street Pragmatics',
    whyItWorks:
      'Because of 333 years of Spanish contact layered atop Austronesian Tagalog, modern Filipino maintains a functional split between two number systems. Native Tagalog numbers (isa, dalawa, tatlo...) anchor counting physical objects, days, and ages—obeying the standard -ng/na linker rule—while Spanish numbers dominate clock time ("alas-tres y media"), dates, and rapid market prices ("singkuwenta", "nobenta").',
    mentalModel:
      'Use Native Tagalog + Linker when counting things ("dalawang kanin", "apat na tao"), and Spanish "alas- + hour + ng umaga/hapon/gabi" whenever checking the clock! For jeepneys, remember the 3-beat rhythm: Route check ("Dadaan po ba sa...?"), Fare relay ("Makikisuyo po, bayad po!"), Stop call ("Para po sa kanto!").',
    commonTraps: [
      {
        mistake: 'Adding "-ng" to "apat" or "anim" (*apatng tao / *animng itlog)',
        fix: 'Consonant-final numbers (4 = apat, 6 = anim, 9 = siyam) MUST use separate "na": "apat na tao", "anim na itlog".',
        reason: 'Only vowel-final numbers (isa, dalawa, tatlo, lima, pito, walo, sampu) attach "-ng" directly.',
      },
      {
        mistake: 'Confusing "saan" and "nasaan" when asking directions',
        fix: 'Use "nasaan" for static location ("Nasaan ang banyo?" = Where IS...) and "saan" for motion/action ("Saan ka pupunta?" = Where are you GOING?).',
        reason: '"nasaan" fuses locative "na-" + "saan" (static being-at), parallel to "nasa" vs. "sa".',
      },
    ],
    culturalContext:
      'Jeepney fare-passing is a microcosm of Filipino "bayanihan" (mutual cooperation). Strangers automatically pass coins and change down the bench without even breaking conversation—saying "Makikisuyo po" and "Salamat po" turns commuting into community.',
  },
  m7: {
    moduleId: 'm7',
    title: 'Why Linkers, Three Negators & ng/nang Unlock Complex Fluency',
    whyItWorks:
      'In Tagalog, adjectives, numbers, nouns, and entire relative clauses attach together through a single grammatical glue—the linker ("na / -ng / -g"). Because the linker works symmetrically in either direction ("malaking bahay" = "bahay na malaki"), you can stack modifiers infinitely once you obey the final-sound rule. Meanwhile, separating "ng" (nominal case marker) from "nang" (adverbial/conjunctive marker) removes ambiguity even though both sound identical.',
    mentalModel:
      'Run two instant mental tests:\n1) Negation Triad: Fact/action ("not") → hindi; Possession/existence ("none/no/absent") → wala; Command ("don\'t!") → huwag.\n2) ng vs. nang: Ask WHAT/WHOSE? → write "ng". Ask HOW/WHEN/HOW MUCH/SO THAT? → write "nang".',
    commonTraps: [
      {
        mistake: 'Translating "I don\'t have..." literally with "hindi" (*Hindi ako may pera)',
        fix: 'Replace "may/mayroon" entirely with "wala" + linked pronoun: "Wala akong pera."',
        reason: 'In Tagalog, "wala" is the single built-in negative counterpart of existential "may/mayroon".',
      },
      {
        mistake: 'Dropping the linker between adjective and noun (*masarap pagkain / *bago libro)',
        fix: 'Always glue modifiers: consonant → "na" ("masarap na pagkain"), vowel → "-ng" ("bagong libro").',
        reason: 'Without the linker, two adjacent content words sound like a full predicate sentence ("The food is delicious") rather than a modified noun phrase ("delicious food")!',
      },
    ],
    culturalContext:
      'Notice how "hindi" + "pa" ("hindi pa po") and "wala" + "pa" ("wala pa po") let you decline or defer politely without harsh finality—reflecting Filipino conversational gentleness.',
  },
  m8: {
    moduleId: 'm8',
    title: 'Register Fluidity: Spoken Contractions, Recent Past & Smart Taglish',
    whyItWorks:
      'Living Manila Filipino isn\'t "broken" Tagalog—it follows systematic phonological reduction and hybrid morphology. Vowel clusters smooth into single syllables (mayroon → meron, kailangan → kelangan, hindi → \'di, tayo na → tara), while Smart Taglish preserves 100% Tagalog syntax, markers, and aspect morphology (prefix + CV reduplication: "nagko-commute", "mag-text", "umorder") while slotting in modern English vocabulary.',
    mentalModel:
      'Master the Recent-Completed ("just did X") shortcut: ka- + CV reduplication + root + Ng-pronoun + "lang" ("Kakakain ko lang!", "Kakarating mo lang?", "Kakaalis lang ng bus!"). Notice it takes NO Ang-marker at all—every participant stays in Ng/Sa!',
    commonTraps: [
      {
        mistake: 'Using "ako" with recent-past kaka- verbs (*Kakakain ako lang)',
        fix: 'Always use the Ng-pronoun set with recent past: "Kakakain ko lang!", "Kakagising niya lang!"',
        reason: 'Recent-completed kaka- verbs are grammatically focusless/impersonal (literally "just-eating of-me only").',
      },
      {
        mistake: 'Dropping the hyphen when attaching Tagalog affixes to English verbs (*nagorder, *magtext)',
        fix: 'Insert a hyphen between Tagalog affixes and foreign roots: "nag-order", "mag-text", "nagko-commute".',
        reason: 'Official KWF orthography uses hyphens to keep loanword boundaries legible while preserving Tagalog CV reduplication.',
      },
    ],
    culturalContext:
      'Words like "kilig", "gigil", "tampo", "bahala na", "sayang", and "utang na loob" encode emotional nuances central to Filipino life. Using even one accurately in context instantly deepens rapport with native speakers.',
  },
};
