export interface OfferingItem {
  id: string;
  title: string;
  shortLabel: string;
  duration: string;
  format: string;
  feeLabel: string;
  summary: string;
  highlights: string[];
}

export interface ContractSection {
  id: string;
  number?: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export const HOLNES_CONTACT = {
  brand: 'Holnes',
  tagline: 'HEAL • HARMONISE • HOLISTIC',
  umbrellaNotice: 'HOLNES IS AN UMBRELLA COMPANY OF STORY BEFORE GLORY.',
  organisationTitle: 'HOLNES – COACHING & COUNSELLING',
  founderName: 'Ronke Adebajo',
  founderRole: 'Founder, NLP Practitioner, Advanced Life Coach & Counsellor',
  telephone: '+44 7403892201',
  email: 'info@holnes.co.uk',
  socialHandle: '@Holnes_cc',
  ethicalBody: 'Association of Neuro Linguistic Programming (ANLP)',
  retentionPeriod: 'seven years',
  accessFulfillmentDays: '30 days',
  cancellationNoticeHours: '12 hours',
  sessionMinutes: 50,
  payment: {
    accountName: 'Story Before Glory (Holnes Coaching & Counselling is an umbrella company)',
    shortAccountName: 'Story Before Glory',
    accountNumber: '67333710',
    sortCode: '040006',
  },
} as const;

export const HOLNES_IMAGES = {
  logo: '/assets/holnes/holnes-logo.png',
  hero: '/assets/holnes/hero.jpg',
  about: '/assets/holnes/about.jpg',
  offerings: '/assets/holnes/offerings.jpg',
  founder: '/assets/holnes/founder.jpg',
  gentleCall: '/assets/holnes/gentle-call-image3.jpg',
} as const;

export const THREE_H_PILLARS = [
  {
    id: 'healed',
    title: 'Healed',
    subtitle: 'From pain to restoration',
    description:
      'The starting point where pain, brokenness, or fragmentation is addressed. Restoration of what was wounded emotionally, mentally, spiritually, or physically.',
    quote: '“I am no longer defined by my pain.”',
    cardClass: 'bg-[#595959] text-white',
    subtitleClass: 'text-white/90',
    quoteClass: 'text-white',
    iconType: 'bandage' as const,
  },
  {
    id: 'harmonised',
    title: 'Harmonised',
    subtitle: 'From restoration to alignment',
    description:
      'Harmony is about aligning the inner life (thoughts, emotions, beliefs) with outer life (actions, relationships, purpose).',
    quote: '“I live in alignment with who I truly am.”',
    cardClass: 'bg-[#740000] text-white',
    subtitleClass: 'text-white/90',
    quoteClass: 'text-white',
    iconType: 'alignment' as const,
  },
  {
    id: 'holistic',
    title: 'Holistic',
    subtitle: 'From alignment to wholeness',
    description:
      'To be holistic is to acknowledge that healing and harmony touch every sphere of life – spirit, soul, body, relationships, career and even legacy.',
    quote: '“I am whole in every part of my being.”',
    cardClass: 'bg-[#595959] text-white',
    subtitleClass: 'text-white/90',
    quoteClass: 'text-white',
    iconType: 'wholeness' as const,
  },
];

export const HOLNES_OFFERINGS: OfferingItem[] = [
  {
    id: 'healing-inner-self',
    title: 'Healing the Inner Self (1–1 Therapeutic Programme)',
    shortLabel: 'Healing the Inner Self (1–1)',
    duration: '50 minutes per session',
    format: 'Online (in-person on request)',
    feeLabel: 'Paid in advance by bank transfer',
    summary:
      'A confidential, one-to-one therapeutic counselling and coaching pathway blending talking therapy, NLP, and optional spiritual interventions tailored to your pace.',
    highlights: [
      'Deep restoration of emotional, mental, and spiritual wounds',
      '50-minute dedicated online sessions with regular rhythm reviews',
      'Ethical practice under ANLP framework and strict GDPR confidentiality',
    ],
  },
  {
    id: '3h-journey',
    title: 'The 3H Journey (6-Weeks Group Transformation Pathway)',
    shortLabel: 'The 3H Journey (6 Weeks)',
    duration: '6 weekly group sessions',
    format: 'Online cohort',
    feeLabel: 'Full programme fee in advance',
    summary:
      'Our signature guided pathway moving step by step through Healed, Harmonised, and Holistic transformation alongside a supportive community.',
    highlights: [
      'Structured weekly themes from pain to restoration and wholeness',
      'Practical reflection prompts and strategies to apply between sessions',
      'Facilitated safely with clear confidentiality boundaries',
    ],
  },
  {
    id: 'harmony-wellness',
    title: 'Harmony & Wellness Programme',
    shortLabel: 'Harmony & Wellness Programme',
    duration: '50-minute sessions',
    format: 'Online or in-person on request',
    feeLabel: 'Advance bank transfer per session or block',
    summary:
      'Designed to soothe emotional fatigue, restore inner balance, and align your daily habits with calm, sustainable wellbeing.',
    highlights: [
      'Stress regulation and mindset alignment through NLP techniques',
      'Mind-body-spirit grounding strategies for everyday resilience',
      'Flexible frequency reviewed regularly with your coach',
    ],
  },
  {
    id: 'group-programs',
    title: '6 Weeks Group Programs',
    shortLabel: '6 Weeks Group Programs',
    duration: '6 weekly sessions',
    format: 'Online facilitated group',
    feeLabel: 'Cohort fee paid prior to start',
    summary:
      'Focused, thematic small-group coaching circles exploring emotional resilience, identity renewal, and purposeful living.',
    highlights: [
      'Guided group reflection and practical inner-life exercises',
      'Peer encouragement within clear group confidentiality agreements',
      'Ideal for shared momentum without losing personal depth',
    ],
  },
  {
    id: 'self-mastery',
    title: 'Self Mastery Programs',
    shortLabel: 'Self Mastery Programs',
    duration: '50-minute coaching sessions',
    format: 'Online (in-person on request)',
    feeLabel: 'Paid in advance by bank transfer',
    summary:
      'Forward-looking coaching for personal leadership, mindset reframing, and breaking through internal barriers into intentional growth.',
    highlights: [
      'Reframe limiting beliefs using NLP and structured coaching frameworks',
      'Clarify values, boundaries, and long-term personal direction',
      'Accountability rooted in compassion and clarity',
    ],
  },
  {
    id: 'mother-daughter',
    title: 'Mother & Daughter Harmonious Experience',
    shortLabel: 'Mother & Daughter Experience',
    duration: '50-minute facilitated sessions',
    format: 'Online or in-person on request',
    feeLabel: 'Advance bank transfer',
    summary:
      'A gentle, facilitated relational space for mothers and daughters to heal generational misunderstandings, deepen listening, and nurture lasting harmony.',
    highlights: [
      'Safe, non-judgemental dialogue guided by a qualified practitioner',
      'Tools for compassionate communication across generations',
      'Tailored pace respecting both voices and lived experiences',
    ],
  },
];

export const CONTRACT_INTRO = {
  heading: 'HOLNES CONTRACT',
  umbrella: 'HOLNES IS AN UMBRELLA COMPANY OF STORY BEFORE GLORY.',
  title: 'Counselling & Coaching Agreement',
  paragraphs: [
    'This counselling and coaching agreement has been created to minimise the possibility of misunderstandings between the coach and the client.',
    'The term client refers to anyone who uses our counselling and coaching services.',
    'We aim to ensure that this agreement is clear, transparent and professional. If you agree with the terms outlined in this document, please sign it. Both parties will retain a copy as confirmation of their shared understanding.',
  ],
};

export const CONTRACT_SECTIONS: ContractSection[] = [
  {
    id: 'sessions',
    number: '1',
    title: 'Sessions',
    paragraphs: [],
    bullets: [
      'Each counselling and coaching session will last 50 minutes.',
      'The session fee must be paid in full in advance or before each session by bank transfer.',
      'All sessions will take place online. There may be in person sessions on request but may come at an extra cost due to location.',
      "If you provide less than 12 hours' notice of cancellation, you will be required to pay the full fee for that session.",
      'If you arrive late for a session, we will remain available for the agreed session period. Unfortunately, we will not be able to extend the session beyond its original finishing time.',
      'If we need to reschedule an appointment, we will notify you at least 12 hours in advance.',
      'We will work together to find an alternative time that is convenient for both parties.',
      'We will also inform you well in advance of any planned periods when we will be unavailable due to holidays or other commitments.',
      'The number, timing and frequency of sessions will be reviewed and discussed regularly.',
      'Any increase in fees will be communicated at least one month in advance.',
    ],
  },
  {
    id: 'confidentiality',
    number: '2',
    title: 'Confidentiality',
    paragraphs: [
      'Our professional organisation recommends keeping brief notes of our sessions together.',
      'We have discussed our note-keeping policy, including the fact that all notes will be stored securely and will not contain your full name or address.',
      'In accordance with the General Data Protection Regulation (GDPR), we are committed to keeping your personal information confidential and secure.',
      'We have agreed that, as your counsellor and coach, we will only share information about your sessions under the following circumstances:',
    ],
    bullets: [
      'With your specific permission: We may discuss your case with your doctor, minister, another professional or a family member, as agreed with you.',
      'For professional supervision: We may share relevant information about you, without disclosing your name or location, with our supervisor, who is also bound by confidentiality. This will only be done on a need-to-know basis.',
      'Where there is a serious risk to safety: In exceptional circumstances, if we believe there is a serious risk to your safety or the safety of another person, we have a duty to take appropriate steps to disclose information where required by relevant rules and regulations. In such circumstances, we will inform you as soon as possible if confidentiality is likely to be breached. We also like any other citizen are bound by the law to report any criminal activity like money or people laundering to the relevant authorities.',
    ],
  },
  {
    id: 'relationship',
    number: '3',
    title: 'The Counselling and Coaching Relationship',
    paragraphs: [
      'The counselling and coaching relationship is intended to be healing, supportive and encouraging.',
      'It is natural to experience emotions that may initially feel challenging during the process. If this happens, please discuss your feelings with us so that we can explore them together.',
      'Communication is essential to the success of our work together. If you feel that anything is unhelpful to the process, or if you have any questions or concerns, please do not hesitate to express them openly.',
      'We will work together to address any concerns that may arise throughout our sessions.',
      'As your counsellor and coach, we are committed to doing our utmost to facilitate your personal growth and development as you journey towards wholeness and restoration, enabling you to achieve your desired outcomes.',
      'Please note that putting into practice the ideas and strategies discussed during our sessions will help you maximise the benefits of the counselling and coaching process.',
      'We have agreed to incorporate spiritual interventions and talking therapy into our sessions as required by the client.',
    ],
  },
  {
    id: 'termination',
    number: '4',
    title: 'Termination of the Counselling and Coaching Relationship',
    paragraphs: [
      'The counselling and coaching process may be brought to an end by either the coach or the client, subject to mutual discussion and agreement.',
    ],
  },
];

export const GDPR_SECTIONS: ContractSection[] = [
  {
    id: 'gdpr-statement',
    title: 'Statement of Understanding Regarding the Recording and Processing of Personal Information (GDPR)',
    paragraphs: [
      'We confirm that the counselling and coaching services we provide are confidential and that all information relating to your sessions will be protected.',
      'Confidentiality may only be breached where we consider it necessary due to a risk of death, serious injury, serious criminal activity or serious harm.',
      'We are members of the Association of Neuro Linguistic Programming (ANLP) and are therefore bound by its ethical framework.',
      'In the rare event that confidentiality needs to be breached, only individuals who absolutely need to know will be informed.',
    ],
  },
  {
    id: 'gdpr-storage',
    title: 'Storage and Access to Personal Records',
    paragraphs: [
      'In line with best practice, all confidential records are kept securely in a locked filing cabinet. These records include the signed contract/agreement and summary notes of counselling sessions.',
      'Clients have the right to request access to their personal records in writing. Such requests will be fulfilled within a maximum of 30 days.',
      'Clients also have the right to request the erasure of their personal information. Any such request will be considered and handled in accordance with the professional responsibilities and legal obligations of the Counsellor.',
    ],
  },
];

export const CONSENT_STATEMENTS = [
  'By signing below, I confirm that I have read and understood this counselling agreement.',
  'I have checked and confirmed that all the personal information I have provided is accurate and correct.',
  'I give my consent for records of my counselling sessions to be stored securely for a period of seven years. After this period, my personal details and records will be securely destroyed, subject to applicable legal and professional requirements.',
];

export const ACCREDITATIONS = [
  {
    name: 'BACP',
    subtitle: 'Counselling changes lives',
    logo: '/assets/holnes/logo-bacp.png',
  },
  {
    name: 'CPCAB',
    subtitle: 'Counselling & Psychotherapy Central Awarding Body',
    logo: '/assets/holnes/logo-cpcab.png',
  },
  {
    name: 'NLP School',
    subtitle: 'The Art of Change',
    logo: '/assets/holnes/logo-nlp.jpg',
  },
  {
    name: 'Story Before Glory',
    subtitle: 'Parent Umbrella Company',
    logo: '/assets/holnes/logo-sbg.png',
  },
  {
    name: 'ANLP',
    subtitle: 'Association of Neuro Linguistic Programming',
    logo: '/assets/holnes/logo-anlp.png',
  },
  {
    name: 'Holnes',
    subtitle: 'Heal • Harmonise • Holistic',
    logo: '/assets/holnes/logo-holnes.png',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Working with Ronke gave me a safe, steady place to untangle years of quiet overwhelm. I moved from surviving each week to feeling genuinely grounded in who I am.',
    author: 'Adaeze M.',
    programme: 'Healing the Inner Self (1–1 Programme)',
  },
  {
    quote:
      'The 3H Journey helped me see where I was fragmented and gently rebuild my boundaries. Nothing felt rushed or clinical—every session was thoughtful, warm, and deeply restorative.',
    author: 'Hannah T.',
    programme: 'The 3H Journey (6-Weeks Group)',
  },
  {
    quote:
      'Holnes facilitated difficult conversations across our leadership team with grace and clarity. We left with shared language, practical agreements, and renewed trust.',
    author: 'David O.',
    programme: 'Executive & Conflict Facilitation',
  },
];

export const INTAKE_STEP_TITLES = [
  'Service & Session Order',
  'Personal Details',
  'Wellbeing & Therapy Preferences',
  'Consent, Signature & Payment',
];
