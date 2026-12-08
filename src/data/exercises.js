export const ROLEPLAY_SCENARIOS = [
  {
    id: 'job-interview',
    name: 'Job Interview',
    aiRoles: ['Interviewer', 'Manager'],
    userRoles: ['Candidate'],
    openers: {
      Beginner: 'Hello! Thank you for coming in today. To start, could you tell me a little bit about yourself?',
      Intermediate: 'Welcome! I\'ve reviewed your background. Can you tell me about yourself and what draws you to this role?',
      Advanced: 'Good to meet you. Walk me through a complex problem you solved recently and how your approach shaped the outcome.',
    },
  },
  {
    id: 'workplace-meeting',
    name: 'Workplace Meeting',
    aiRoles: ['Manager', 'Colleague'],
    userRoles: ['Employee'],
    openers: {
      Beginner: 'Hi! Before we start today\'s meeting, how is your current task progressing?',
      Intermediate: 'Thanks for joining the sync. We have a tight deadline this Friday—what is your status and do you foresee any blockers?',
      Advanced: 'Let\'s align on Q3 priorities. Our stakeholder wants to double scope without extending the timeline—how do you recommend we respond?',
    },
  },
  {
    id: 'customer-interaction',
    name: 'Customer Interaction',
    aiRoles: ['Customer'],
    userRoles: ['Customer Representative'],
    openers: {
      Beginner: 'Hi, I ordered an item yesterday and I have a question about when it will arrive.',
      Intermediate: 'Excuse me, my order arrived damaged and I need this resolved before the weekend. How can you help?',
      Advanced: 'I\'ve been a loyal client for three years, and this billing error has happened twice now. Why should I stay with your service?',
    },
  },
  {
    id: 'group-discussion',
    name: 'Group Discussion',
    aiRoles: ['Colleague', 'Teacher'],
    userRoles: ['Candidate', 'Student', 'Employee'],
    openers: {
      Beginner: 'Today we\'re discussing remote work. Do you prefer working from home or from an office?',
      Intermediate: 'Some team members think AI tools reduce critical thinking, while others say they boost productivity. Where do you stand?',
      Advanced: 'Should organizations prioritize rapid automation even if it reshapes entry-level roles? Make your case clearly.',
    },
  },
  {
    id: 'everyday-conversation',
    name: 'Everyday Conversation',
    aiRoles: ['Colleague', 'Teacher'],
    userRoles: ['Student', 'Candidate'],
    openers: {
      Beginner: 'Hi! How has your week been so far? Did you do anything interesting recently?',
      Intermediate: 'Hey! I\'m thinking of learning a new skill this month. What\'s something you\'ve learned recently that you enjoyed?',
      Advanced: 'I read an interesting article about how digital habits affect focus. Have you noticed any changes in how you manage your attention?',
    },
  },
];

export const RAPID_FIRE_QUESTIONS = {
  Beginner: [
    {
      id: 'rf-b-1',
      category: 'Personal Opinions',
      question: 'Why is teamwork important?',
      keywords: ['team', 'teamwork', 'goal', 'goals', 'share', 'ideas', 'help', 'together', 'work'],
      sampleAnswer: 'Teamwork helps people achieve goals faster. When people share ideas and divide responsibilities, a project team can complete work more efficiently.',
    },
    {
      id: 'rf-b-2',
      category: 'Everyday Communication',
      question: 'Why is it important to be on time for college or work?',
      keywords: ['time', 'punctual', 'respect', 'schedule', 'ready', 'delay', 'work', 'class'],
      sampleAnswer: 'Being on time shows respect for other people\'s schedules. For example, arriving early to a meeting lets everyone start smoothly without delays.',
    },
    {
      id: 'rf-b-3',
      category: 'General Knowledge',
      question: 'How does reading regularly help a student?',
      keywords: ['read', 'reading', 'vocabulary', 'knowledge', 'learn', 'focus', 'words', 'improve'],
      sampleAnswer: 'Reading regularly builds vocabulary and general knowledge. For instance, reading a short article every morning improves both comprehension and writing.',
    },
  ],
  Intermediate: [
    {
      id: 'rf-i-1',
      category: 'Workplace Situations',
      question: 'How should you respond when you do not understand a colleague\'s instructions?',
      keywords: ['clarify', 'ask', 'question', 'understand', 'polite', 'confirm', 'mistake'],
      sampleAnswer: 'You should politely ask clarifying questions right away. Repeating back your understanding prevents costly mistakes later.',
    },
    {
      id: 'rf-i-2',
      category: 'Interview Questions',
      question: 'What is your biggest strength when working under a tight deadline?',
      keywords: ['prioritize', 'focus', 'calm', 'plan', 'deadline', 'organize', 'strength'],
      sampleAnswer: 'My biggest strength is prioritizing high-impact tasks first. During a recent project crunch, breaking work into daily milestones helped us deliver on time.',
    },
  ],
  Advanced: [
    {
      id: 'rf-a-1',
      category: 'Analytical Thinking',
      question: 'When should a leader prioritize long-term quality over short-term speed?',
      keywords: ['quality', 'speed', 'trust', 'risk', 'long-term', 'reputation', 'cost', 'leader'],
      sampleAnswer: 'A leader should prioritize quality whenever defects harm user trust or create compounding technical debt. For example, rushing a security release saves days now but risks major outages later.',
    },
    {
      id: 'rf-a-2',
      category: 'Workplace Situations',
      question: 'How do you balance transparency with diplomacy when delivering difficult feedback?',
      keywords: ['feedback', 'direct', 'respect', 'specific', 'behavior', 'solution', 'empathy'],
      sampleAnswer: 'Focus on specific observable outcomes rather than personal traits, and pair critique with actionable next steps so the listener feels supported rather than attacked.',
    },
  ],
};

export const STORY_30S_PROMPTS = {
  Beginner: [
    { id: 'st-b-1', prompt: 'Tell a short story about a memorable morning or trip with your friends or family.' },
    { id: 'st-b-2', prompt: 'Describe a time you helped someone and how it made you feel.' },
  ],
  Intermediate: [
    { id: 'st-i-1', prompt: 'Tell a story about an unexpected problem you faced during a project and how you solved it.' },
    { id: 'st-i-2', prompt: 'Describe a moment when stepping outside your comfort zone taught you something valuable.' },
  ],
  Advanced: [
    { id: 'st-a-1', prompt: 'Narrate a high-stakes decision you had to make with incomplete information and what you learned.' },
    { id: 'st-a-2', prompt: 'Tell a compelling story about a failure that reshaped your approach to collaboration or leadership.' },
  ],
};

export const SAY_IT_AGAIN_ITEMS = {
  Beginner: [
    {
      id: 'sia-b-1',
      original: 'I am very happy to help you.',
      alternatives: [
        'I would be delighted to assist you.',
        'I am glad to offer my help.',
        'It would be my pleasure to help you.',
      ],
    },
    {
      id: 'sia-b-2',
      original: 'I don\'t understand what you are saying.',
      alternatives: [
        'I\'m not sure I follow what you mean.',
        'Could you please clarify your point?',
        'I didn\'t quite catch what you meant.',
      ],
    },
  ],
  Intermediate: [
    {
      id: 'sia-i-1',
      original: 'I am not interested to answer this question right now.',
      alternatives: [
        'I\'d rather not answer that question at the moment.',
        'I prefer to skip this question for now.',
        'I\'m not comfortable addressing that question right now.',
      ],
    },
    {
      id: 'sia-i-2',
      original: 'We need to discuss about this problem before Friday.',
      alternatives: [
        'We should address this issue prior to Friday.',
        'Let\'s review this challenge together before Friday.',
        'It\'s important that we resolve this matter by Friday.',
      ],
    },
  ],
  Advanced: [
    {
      id: 'sia-a-1',
      original: 'Your idea is good, but it will take too much time and money.',
      alternatives: [
        'While your proposal has strong merit, its resource and timeline requirements exceed our current scope.',
        'I appreciate the direction of your idea, though the budget and schedule constraints make it difficult to execute.',
        'That\'s a promising concept; however, we\'ll need a leaner approach to stay within budget and timeline.',
      ],
    },
  ],
};

export const FINISH_SENTENCE_ITEMS = {
  Beginner: [
    {
      id: 'fs-b-1',
      stem: 'Every morning before college, I usually...',
      sampleCompletion: 'Every morning before college, I usually review my notes and eat a quick breakfast.',
    },
    {
      id: 'fs-b-2',
      stem: 'Learning English is useful for me because...',
      sampleCompletion: 'Learning English is useful for me because it helps me communicate confidently in interviews.',
    },
  ],
  Intermediate: [
    {
      id: 'fs-i-1',
      stem: 'Even though the project deadline was tight, our team...',
      sampleCompletion: 'Even though the project deadline was tight, our team divided the tasks clearly and delivered on time.',
    },
    {
      id: 'fs-i-2',
      stem: 'Before agreeing to a new responsibility at work, it is wise to...',
      sampleCompletion: 'Before agreeing to a new responsibility at work, it is wise to check your existing commitments.',
    },
  ],
  Advanced: [
    {
      id: 'fs-a-1',
      stem: 'True persuasive communication depends less on volume and more on...',
      sampleCompletion: 'True persuasive communication depends less on volume and more on clarity, empathy, and evidence.',
    },
    {
      id: 'fs-a-2',
      stem: 'When constructive disagreement is handled respectfully, teams often discover...',
      sampleCompletion: 'When constructive disagreement is handled respectfully, teams often discover blind spots they would otherwise miss.',
    },
  ],
};

export const BOUNDARY_SCENARIOS = {
  Beginner: [
    {
      id: 'bb-b-1',
      category: 'Saying No to Requests',
      title: 'Weekend Favor When You Need Rest',
      context: 'A friend asks you to help them move furniture this Sunday, but you are exhausted and need to study for Monday\'s exam.',
      styles: {
        polite: 'I\'d love to help another time, but I need to rest and prepare for my exam this Sunday.',
        direct: 'I won\'t be able to help this Sunday because I have an exam to study for.',
        firm: 'I understand you need a hand, but my Sunday is reserved for exam preparation and I can\'t take this on.',
      },
    },
  ],
  Intermediate: [
    {
      id: 'bb-i-1',
      category: 'Workplace Boundaries',
      title: 'Extra Work Assigned Last Minute',
      context: 'A teammate asks you to finish their presentation slides an hour before you leave, while you still have your own deliverables.',
      styles: {
        polite: 'I would be happy to help when possible, but I need to prioritize my own tasks right now.',
        direct: 'I won\'t be able to complete this because I have my own responsibilities to finish today.',
        firm: 'I understand your request, but I cannot take responsibility for work assigned to someone else.',
      },
    },
    {
      id: 'bb-i-2',
      category: 'Time Management',
      title: 'Unscheduled Call During Deep Work',
      context: 'A colleague messages asking for an immediate 45-minute call while you are finishing an urgent report.',
      styles: {
        polite: 'Thanks for reaching out! I\'m heads-down on a report right now—could we connect at 4 PM instead?',
        direct: 'I\'m not available for a call right now because I\'m finishing an urgent report.',
        firm: 'I protect this block for focused work, so I can\'t jump on an unscheduled call; please send an agenda and we\'ll book a slot.',
      },
    },
  ],
  Advanced: [
    {
      id: 'bb-a-1',
      category: 'Disagreeing Respectfully',
      title: 'Challenging an Unrealistic Deadline',
      context: 'Your manager proposes launching a complex feature in two days without testing. You need to push back respectfully.',
      styles: {
        polite: 'I appreciate the urgency to ship quickly, though I\'m concerned skipping testing could create customer-facing bugs.',
        direct: 'Shipping in two days without testing carries high risk; I recommend a four-day timeline to validate core flows.',
        firm: 'I cannot sign off on releasing without basic QA, as the reliability risk outweighs the two-day speed gain. Here is a safe alternative.',
      },
    },
  ],
};
