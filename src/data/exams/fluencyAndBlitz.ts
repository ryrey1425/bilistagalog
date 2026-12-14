import type { Exam } from '../../types';

export const FLUENCY_MOCK_EXAM: Exam = {
  id: 'exam-fluency-mock',
  title: 'Comprehensive Conversational Fluency Mock Exam',
  shortTitle: 'Fluency Mock Exam (Full)',
  category: 'fluency',
  description:
    'Capstone 12-question mock exam synthesizing all 8 modules—translation, 4-aspect tables, cloze passages, dictation, error repair, and real-world reading comprehension.',
  timeLimitSeconds: 1200,
  passingScore: 78,
  questions: [
    {
      id: 'fl-1',
      type: 'translation',
      skillAxis: 'markers',
      moduleNumber: 4,
      prompt: 'Translate using Object-Focus (-in): "Did you already read my message?"',
      targetAnswer: 'Binasa mo na ba ang mensahe ko?',
      targetStressed: 'Binása mo na ba ang mensáhe ko?',
      acceptedAnswers: [
        'Binasa mo na ba ang mensahe ko?',
        'Binasa mo na ba ang mensahe ko',
        'Nabasa mo na ba ang mensahe ko?',
      ],
      explanation:
        'Object-focus "binasa" (or abilitative "nabasa") pairs with Ng-pronoun "mo", enclitics "na ba", and Emerald focus "ang mensahe ko".',
      root: 'basa',
    },
    {
      id: 'fl-2',
      type: 'conjugation_table',
      skillAxis: 'aspects',
      moduleNumber: 4,
      prompt: 'Conjugate "kuha" (-in irregular object-focus, take/get) in all 4 aspects:',
      conjugationRoot: 'kuha',
      conjugationAffix: '-in',
      conjugationMeaning: 'to get / take (specific item)',
      conjugationTargets: {
        infinitive: 'kunin',
        completed: 'kinuha',
        incompleted: 'kinukuha',
        contemplated: 'kukunin',
      },
      targetAnswer: 'kunin / kinuha / kinukuha / kukunin',
      acceptedAnswers: ['kunin / kinuha / kinukuha / kukunin'],
      explanation:
        '"kuha" undergoes syncope when suffix -in is present (kunin / kukunin), but reveals the full root in Completed/Incompleted (kinuha / kinukuha).',
      root: 'kuha',
    },
    {
      id: 'fl-3',
      type: 'conjugation_table',
      skillAxis: 'aspects',
      moduleNumber: 4,
      prompt: 'Conjugate "bigay" (-an recipient-focus, give to someone) in all 4 aspects:',
      conjugationRoot: 'bigay',
      conjugationAffix: '-an',
      conjugationMeaning: 'to give to (recipient)',
      conjugationTargets: {
        infinitive: 'bigyan',
        completed: 'binigyan',
        incompleted: 'binibigyan',
        contemplated: 'bibigyan',
      },
      targetAnswer: 'bigyan / binigyan / binibigyan / bibigyan',
      acceptedAnswers: ['bigyan / binigyan / binibigyan / bibigyan'],
      explanation:
        'Syncopated stem "bigy-an" keeps its suffix across all four aspects and infixes -in- in Completed/Incompleted.',
      root: 'bigay',
    },
    {
      id: 'fl-4',
      type: 'cloze',
      skillAxis: 'markers',
      moduleNumber: 7,
      prompt: 'Complete the passage using the exact markers/linkers (si / ng / nang / na):',
      clozeTemplate: 'Nagluto {{0}} Lola {{1}} masarap {{2}} sinigang at kumain kami {{3}} marami!',
      clozeBlanks: [
        { expected: 'si', accepted: ['si'], hint: 'Focus personal name' },
        { expected: 'ng', accepted: ['ng'], hint: 'Direct object marker' },
        { expected: 'na', accepted: ['na'], hint: 'Consonant linker' },
        { expected: 'nang', accepted: ['nang'], hint: 'Adverbial extent' },
      ],
      targetAnswer: 'si / ng / na / nang',
      explanation:
        'Each slot tests a distinct rule: "si" before a personal name, "ng" before an indefinite object, "na" linking consonant-ending "masarap", and "nang" marking adverbial manner/extent ("nang marami").',
      root: 'nang',
    },
    {
      id: 'fl-5',
      type: 'spot_error',
      skillAxis: 'enclitics',
      moduleNumber: 5,
      prompt: 'Fix both the vowel-harmony and enclitic ordering errors ("I also want coffee, please"):',
      buggySentence: 'Gusto din po ako ng kape.',
      targetAnswer: 'Gusto ko rin po ng kape.',
      targetStressed: 'Gustó ko rin pô ng kapé.',
      acceptedAnswers: ['Gusto ko rin po ng kape.', 'Gusto ko rin po ng kape', 'Gusto ko po rin ng kape.'],
      explanation:
        'Two fixes: (1) "gusto" takes Ng-pronoun "ko" (never "ako"), and (2) after vowel-final "ko", "din" shifts to "rin" -> "Gusto ko rin po ng kape."',
      root: 'gusto',
    },
    {
      id: 'fl-6',
      type: 'dictation',
      skillAxis: 'listening',
      moduleNumber: 6,
      prompt: 'Listen carefully and type the exact sentence you hear:',
      audioText: 'Ate, pabili po ng dalawang kanin at isang sinigang.',
      targetAnswer: 'Ate, pabili po ng dalawang kanin at isang sinigang.',
      targetStressed: 'Áte, pabilí pô ng dalawáng kánin at isáng sinigáng.',
      acceptedAnswers: [
        'Ate, pabili po ng dalawang kanin at isang sinigang.',
        'Ate pabili po ng dalawang kanin at isang sinigang',
      ],
      explanation:
        'Real carinderia ordering combining polite title "Ate", "pabili po ng", and vowel-linked numbers ("dalawang", "isang").',
      root: 'bili',
    },
    {
      id: 'fl-7',
      type: 'translation',
      skillAxis: 'markers',
      moduleNumber: 7,
      prompt: 'Translate: "I have no small change, do you have change for 100 pesos?"',
      targetAnswer: 'Wala akong barya, may sukli po ba kayo sa isandaan?',
      targetStressed: 'Walâ akóng bárya, may suklî pô ba kayó sa isandaán?',
      acceptedAnswers: [
        'Wala akong barya, may sukli po ba kayo sa isandaan?',
        'Wala akong barya, may sukli ka ba sa isandaan?',
        'Wala akong barya, may sukli po ba kayo sa isang daan?',
        'Wala akong barya, meron po ba kayong sukli sa isandaan?',
      ],
      explanation:
        'High-utility daily transaction sentence combining "wala akong" (I have no) + "may sukli po ba kayo" (do you have change?).',
      root: 'barya',
    },
    {
      id: 'fl-8',
      type: 'spot_error',
      skillAxis: 'aspects',
      moduleNumber: 3,
      prompt: 'Fix the contemplated -um- verb error ("We will go to Baguio tomorrow"):',
      buggySentence: 'Pumupunta kami sa Baguio bukas.',
      targetAnswer: 'Pupunta kami sa Baguio bukas.',
      targetStressed: 'Pupuntá kamí sa Báguio búkas.',
      acceptedAnswers: ['Pupunta kami sa Baguio bukas.', 'Pupunta kami sa Baguio bukas'],
      explanation:
        '"Pumupunta" is Incompleted (going/habitual). For a planned future trip ("bukas"), drop "-um-" and keep only CV reduplication -> "Pupunta".',
      root: 'punta',
    },
    {
      id: 'fl-9',
      type: 'translation',
      skillAxis: 'enclitics',
      moduleNumber: 5,
      prompt: 'Translate: "Oh, you know how to cook adobo after all!" (Include realization particle)',
      targetAnswer: 'Marunong ka palang magluto ng adobo!',
      targetStressed: 'Marúnong ka paláng maglútò ng adóbo!',
      acceptedAnswers: [
        'Marunong ka palang magluto ng adobo!',
        'Marunong ka palang magluto ng adobo',
        'Marunong ka pala magluto ng adobo!',
        'Marunong ka pala magluto ng adobo',
      ],
      explanation:
        '"marunong" (know how to) + "ka" + "pala" (oh, after all!) + linker "-ng" ("palang") + infinitive "magluto ng adobo".',
      root: 'pala',
    },
    {
      id: 'fl-10',
      type: 'dictation',
      skillAxis: 'listening',
      moduleNumber: 8,
      prompt: 'Listen and type the conversational sentence:',
      audioText: 'Kakakain ko lang, pero gusto ko pa ng halo-halo!',
      targetAnswer: 'Kakakain ko lang, pero gusto ko pa ng halo-halo!',
      targetStressed: 'Kakakáin ko lang, péro gustó ko pa ng hálo-hálo!',
      acceptedAnswers: [
        'Kakakain ko lang, pero gusto ko pa ng halo-halo!',
        'Kakakain ko lang pero gusto ko pa ng halo-halo',
      ],
      explanation:
        'Combines recent-past "kakakain ko lang" with "pero" (but) and "pa" (still/more).',
      root: 'kain',
    },
    {
      id: 'fl-11',
      type: 'translation',
      skillAxis: 'markers',
      moduleNumber: 4,
      prompt: 'Translate using transfer prefix i-: "I gave the house key to Carlo."',
      targetAnswer: 'Ibinigay ko ang susi ng bahay kay Carlo.',
      targetStressed: 'Ibinigáy ko ang súsì ng báhay kay Cárlo.',
      acceptedAnswers: [
        'Ibinigay ko ang susi ng bahay kay Carlo.',
        'Ibinigay ko ang susi ng bahay kay Carlo',
        'Binigay ko ang susi ng bahay kay Carlo.',
      ],
      explanation:
        'i- verb "ibinigay" spotlights the transferred item ("ang susi ng bahay"), marks the giver with "ko", and marks the recipient with "kay Carlo".',
      root: 'bigay',
    },
    {
      id: 'fl-12',
      type: 'reading',
      skillAxis: 'vocabulary',
      moduleNumber: 8,
      passageTL:
        'Tuwing Sabado ng umaga, sumasakay sina Rico at Joy ng jeepney papuntang palengke. Bumibili sila ng sariwang gulay, manok, at hinog na mangga. Pag-uwi nila, si Rico ang nagluluto ng sinigang habang si Joy naman ang naghahanda ng mesa at malamig na buko juice.',
      passageTLStressed:
        'Tuwíng Sábado ng umága, sumasakáy siná Ríco at Joy ng jéepney papuntáng paléngke. Bumibilí silá ng saríwang gúlay, manók, at hinóg na manggá. Pag-uwî nilá, si Ríco ang naglulútò ng sinigáng hábang si Joy namán ang naghahandâ ng mésa at malamíg na búko juice.',
      prompt: 'When they get home from the market, who cooks the sinigang and what does Joy prepare? (Answer in English)',
      targetAnswer: 'Rico cooks the sinigang, while Joy sets the table and prepares cold buko juice.',
      acceptedAnswers: [
        'Rico cooks the sinigang while Joy sets the table and prepares cold buko juice',
        'Rico cooks the sinigang and Joy prepares the table and buko juice',
        'Rico cooks sinigang and Joy prepares the table and cold buko juice',
        'Rico cooks the sinigang, Joy prepares the table and buko juice',
      ],
      explanation:
        '"si Rico ang nagluluto ng sinigang" = Rico is the one cooking sinigang; "habang si Joy naman ang naghahanda ng mesa at malamig na buko juice" = while Joy prepares the table and cold buko juice.',
      root: 'luto',
    },
  ],
};

export interface SpeedBlitzItem {
  id: string;
  prompt: string;
  target: string;
  targetStressed: string;
  accepted: string[];
  tag: string;
}

export const SPEED_BLITZ_POOL: SpeedBlitzItem[] = [
  { id: 'sb-1', prompt: 'Thank you (polite)', target: 'Salamat po', targetStressed: 'Salámat pô', accepted: ['Salamat po', 'Maraming salamat po'], tag: 'Survival' },
  { id: 'sb-2', prompt: 'How much is this? (polite)', target: 'Magkano po ito?', targetStressed: 'Magkáno pô itó?', accepted: ['Magkano po ito?', 'Magkano po ito', "Magkano po 'to?"], tag: 'Market' },
  { id: 'sb-3', prompt: 'Have you eaten yet?', target: 'Kumain ka na ba?', targetStressed: 'Kumáin ka na ba?', accepted: ['Kumain ka na ba?', 'Kumain ka na ba'], tag: 'Enclitics' },
  { id: 'sb-4', prompt: 'Here is my fare! (jeepney)', target: 'Bayad po!', targetStressed: 'Báyad pô!', accepted: ['Bayad po!', 'Bayad po'], tag: 'Transit' },
  { id: 'sb-5', prompt: 'Stop at the corner, please!', target: 'Para po sa kanto!', targetStressed: 'Pára pô sa kánto!', accepted: ['Para po sa kanto!', 'Para po sa kanto'], tag: 'Transit' },
  { id: 'sb-6', prompt: 'I want coffee.', target: 'Gusto ko ng kape.', targetStressed: 'Gustó ko ng kapé.', accepted: ['Gusto ko ng kape.', 'Gusto ko ng kape'], tag: 'Markers' },
  { id: 'sb-7', prompt: 'I have no money.', target: 'Wala akong pera.', targetStressed: 'Walâ akóng péra.', accepted: ['Wala akong pera.', 'Wala akong pera'], tag: 'Negation' },
  { id: 'sb-8', prompt: 'Me too!', target: 'Ako rin!', targetStressed: 'Akó rin!', accepted: ['Ako rin!', 'Ako rin'], tag: 'Enclitics' },
  { id: 'sb-9', prompt: 'I ate the mango. (object-focus)', target: 'Kinain ko ang mangga.', targetStressed: 'Kináin ko ang manggá.', accepted: ['Kinain ko ang mangga.', 'Kinain ko ang mangga'], tag: 'Object-Focus' },
  { id: 'sb-10', prompt: 'Where is the restroom? (polite)', target: 'Nasaan po ang banyo?', targetStressed: 'Nasaán pô ang bányo?', accepted: ['Nasaan po ang banyo?', 'Nasaan po ang banyo'], tag: 'Survival' },
  { id: 'sb-11', prompt: 'I am already full.', target: 'Busog na ako.', targetStressed: 'Busóg na akó.', accepted: ['Busog na ako.', 'Busog na ako'], tag: 'Enclitics' },
  { id: 'sb-12', prompt: 'Just water, please.', target: 'Tubig lang po.', targetStressed: 'Túbig lang pô.', accepted: ['Tubig lang po.', 'Tubig lang po'], tag: 'Food' },
  { id: 'sb-13', prompt: 'Don\'t worry!', target: 'Huwag kang mag-alala!', targetStressed: 'Huwág kang mag-alalâ!', accepted: ['Huwag kang mag-alala!', 'Huwag kang mag-alala', "'Wag kang mag-alala!"], tag: 'Negation' },
  { id: 'sb-14', prompt: 'I just ate!', target: 'Kakakain ko lang!', targetStressed: 'Kakakáin ko lang!', accepted: ['Kakakain ko lang!', 'Kakakain ko lang'], tag: 'Recent Past' },
  { id: 'sb-15', prompt: 'Come on, let\'s eat!', target: 'Tara, kain tayo!', targetStressed: 'Tará, káin táyo!', accepted: ['Tara, kain tayo!', 'Tara kain tayo!', 'Tara, kain tayo'], tag: 'Colloquial' },
  { id: 'sb-16', prompt: 'I love you.', target: 'Mahal kita.', targetStressed: 'Mahál kitá.', accepted: ['Mahal kita.', 'Mahal kita'], tag: 'Pronouns' },
  { id: 'sb-17', prompt: 'What are you doing?', target: 'Anong ginagawa mo?', targetStressed: 'Anóng ginagawâ mo?', accepted: ['Anong ginagawa mo?', 'Ano ang ginagawa mo?', 'Anong ginagawa mo'], tag: 'Object-Focus' },
  { id: 'sb-18', prompt: 'Take care going home!', target: 'Ingat ka pauwi!', targetStressed: 'Íngat ka pauwî!', accepted: ['Ingat ka pauwi!', 'Ingat ka pauwi'], tag: 'Farewell' },
  { id: 'sb-19', prompt: 'Come what may!', target: 'Bahala na!', targetStressed: 'Bahálà na!', accepted: ['Bahala na!', 'Bahala na'], tag: 'Idioms' },
  { id: 'sb-20', prompt: 'Not yet (polite).', target: 'Hindi pa po.', targetStressed: 'Hindî pa pô.', accepted: ['Hindi pa po.', 'Hindi pa po'], tag: 'Enclitics' },
  { id: 'sb-21', prompt: 'Good morning! (polite)', target: 'Magandang umaga po!', targetStressed: 'Magandáng umága pô!', accepted: ['Magandang umaga po!', 'Magandang umaga po'], tag: 'Greeting' },
  { id: 'sb-22', prompt: 'I do not know (polite).', target: 'Hindi ko po alam.', targetStressed: 'Hindî ko pô alám.', accepted: ['Hindi ko po alam.', 'Hindi ko po alam', "'Di ko po alam."], tag: 'Survival' },
  { id: 'sb-23', prompt: 'Just go straight, please.', target: 'Diretso lang po.', targetStressed: 'Dirétso lang pô.', accepted: ['Diretso lang po.', 'Diretso lang po'], tag: 'Directions' },
  { id: 'sb-24', prompt: 'I am studying Tagalog.', target: 'Nag-aaral ako ng Tagalog.', targetStressed: 'Nag-aáral akó ng Tagálog.', accepted: ['Nag-aaral ako ng Tagalog.', 'Nag-aaral ako ng Tagalog'], tag: 'Actor-Focus' },
];

export interface VerbGauntletItem {
  id: string;
  root: string;
  affix: string;
  aspect: 'Infinitive' | 'Completed' | 'Incompleted' | 'Contemplated';
  english: string;
  target: string;
  targetStressed: string;
  ruleHint: string;
}

export const VERB_GAUNTLET_POOL: VerbGauntletItem[] = [
  { id: 'vg-1', root: 'kain', affix: '-um-', aspect: 'Incompleted', english: 'eating (actor)', target: 'kumakain', targetStressed: 'kumakáin', ruleHint: '-um- + ka- redup' },
  { id: 'vg-2', root: 'kain', affix: '-um-', aspect: 'Contemplated', english: 'will eat (actor)', target: 'kakain', targetStressed: 'kakáin', ruleHint: 'drop -um-, keep ka-' },
  { id: 'vg-3', root: 'kain', affix: '-in', aspect: 'Completed', english: 'ate [the food]', target: 'kinain', targetStressed: 'kináin', ruleHint: 'drop -in, infix -in-' },
  { id: 'vg-4', root: 'kain', affix: '-in', aspect: 'Contemplated', english: 'will eat [the food]', target: 'kakainin', targetStressed: 'kakáinin', ruleHint: 'ka- + kain + -in' },
  { id: 'vg-5', root: 'luto', affix: 'mag-', aspect: 'Incompleted', english: 'cooking (actor)', target: 'nagluluto', targetStressed: 'naglulútò', ruleHint: 'nag- + lu- redup' },
  { id: 'vg-6', root: 'luto', affix: 'mag-', aspect: 'Contemplated', english: 'will cook (actor)', target: 'magluluto', targetStressed: 'maglulútò', ruleHint: 'mag- + lu- redup' },
  { id: 'vg-7', root: 'luto', affix: '-in', aspect: 'Completed', english: 'cooked [the dish]', target: 'niluto', targetStressed: 'nilútò', ruleHint: 'L-root takes ni-' },
  { id: 'vg-8', root: 'luto', affix: '-in', aspect: 'Contemplated', english: 'will cook [the dish]', target: 'lulutuin', targetStressed: 'lulutúin', ruleHint: 'lu- + luto(u) + -in' },
  { id: 'vg-9', root: 'bili', affix: '-um-', aspect: 'Contemplated', english: 'will buy (actor)', target: 'bibili', targetStressed: 'bibilí', ruleHint: 'drop -um-, keep bi-' },
  { id: 'vg-10', root: 'bili', affix: '-in', aspect: 'Infinitive', english: 'to buy [specific item]', target: 'bilhin', targetStressed: 'bilhín', ruleHint: 'syncope: *bilihin -> bilhin' },
  { id: 'vg-11', root: 'bili', affix: '-in', aspect: 'Completed', english: 'bought [specific item]', target: 'binili', targetStressed: 'binilí', ruleHint: 'b-in-ili' },
  { id: 'vg-12', root: 'punta', affix: '-um-', aspect: 'Contemplated', english: 'will go', target: 'pupunta', targetStressed: 'pupuntá', ruleHint: 'drop -um-, keep pu-' },
  { id: 'vg-13', root: 'punta', affix: '-an', aspect: 'Completed', english: 'visited [place/person]', target: 'pinuntahan', targetStressed: 'pinuntahán', ruleHint: 'p-in-unta + -han' },
  { id: 'vg-14', root: 'tulog', affix: 'ma-', aspect: 'Incompleted', english: 'sleeping', target: 'natutulog', targetStressed: 'natutúlog', ruleHint: 'na- + tu- + tulog' },
  { id: 'vg-15', root: 'tulog', affix: 'ma-', aspect: 'Contemplated', english: 'will sleep', target: 'matutulog', targetStressed: 'matutúlog', ruleHint: 'ma- + tu- + tulog' },
  { id: 'vg-16', root: 'aral', affix: 'mag-', aspect: 'Incompleted', english: 'studying', target: 'nag-aaral', targetStressed: 'nag-aáral', ruleHint: 'hyphen + V-redup a-' },
  { id: 'vg-17', root: 'inom', affix: '-um-', aspect: 'Incompleted', english: 'drinking', target: 'umiinom', targetStressed: 'umiinóm', ruleHint: 'um- + i- + inom' },
  { id: 'vg-18', root: 'inom', affix: '-um-', aspect: 'Contemplated', english: 'will drink', target: 'iinom', targetStressed: 'iinóm', ruleHint: 'drop um-, keep i-' },
  { id: 'vg-19', root: 'kuha', affix: '-in', aspect: 'Infinitive', english: 'to take/get [item]', target: 'kunin', targetStressed: 'kúnin', ruleHint: 'irregular syncope' },
  { id: 'vg-20', root: 'kuha', affix: '-in', aspect: 'Completed', english: 'took/got [item]', target: 'kinuha', targetStressed: 'kinúhà', ruleHint: 'full root restored: k-in-uha' },
  { id: 'vg-21', root: 'gawa', affix: '-in', aspect: 'Incompleted', english: 'doing/making [task]', target: 'ginagawa', targetStressed: 'ginagawâ', ruleHint: 'g-in-a-gawa' },
  { id: 'vg-22', root: 'gawa', affix: '-in', aspect: 'Contemplated', english: 'will do/make [task]', target: 'gagawin', targetStressed: 'gagawín', ruleHint: 'syncope: ga-gaw-in' },
  { id: 'vg-23', root: 'bigay', affix: 'i-', aspect: 'Completed', english: 'gave [the item]', target: 'ibinigay', targetStressed: 'ibinigáy', ruleHint: 'i- + b-in-igay' },
  { id: 'vg-24', root: 'bigay', affix: '-an', aspect: 'Completed', english: 'gave to [person]', target: 'binigyan', targetStressed: 'binigyán', ruleHint: 'syncopated stem bigy-an' },
  { id: 'vg-25', root: 'tingin', affix: '-an', aspect: 'Infinitive', english: 'to look at', target: 'tingnan', targetStressed: 'tingnán', ruleHint: 'syncope: *tinginan -> tingnan' },
  { id: 'vg-26', root: 'bukas', affix: '-an', aspect: 'Completed', english: 'opened [door/window]', target: 'binuksan', targetStressed: 'binuksán', ruleHint: 'syncope: b-in-uks-an' },
  { id: 'vg-27', root: 'sabi', affix: '-in', aspect: 'Contemplated', english: 'will say/tell [words]', target: 'sasabihin', targetStressed: 'sasabíhin', ruleHint: 'sa- + sabi + -hin' },
  { id: 'vg-28', root: 'uwi', affix: '-um-', aspect: 'Contemplated', english: 'will go home', target: 'uuwi', targetStressed: 'uuwî', ruleHint: 'drop um-, keep u-' },
];
