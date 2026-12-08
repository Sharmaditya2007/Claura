export const SPEAKING_PROMPTS = [
  {
    id: 'prompt-1',
    topic: 'Handling Misunderstandings',
    difficulty: 'Intermediate',
    prompt: 'Someone asks you a question you do not understand, and you prefer not to answer it. How would you respond politely?',
    hint: 'Try: "I\'m not sure I understand what you mean, and I\'d rather not answer that question."',
  },
  {
    id: 'prompt-2',
    topic: 'Daily Routine',
    difficulty: 'Beginner',
    prompt: 'Describe what a friend or family member does every morning before going to work or college.',
    hint: 'Remember subject-verb agreement: "He wakes up...", "She goes to college..."',
  },
  {
    id: 'prompt-3',
    topic: 'Team Collaboration',
    difficulty: 'Intermediate',
    prompt: 'Explain how you handle a disagreement with a teammate during a project.',
    hint: 'Avoid "I am agree" or "discuss about". Use "I agree/disagree" and "discuss the issue".',
  },
  {
    id: 'prompt-4',
    topic: 'Career Goals',
    difficulty: 'Advanced',
    prompt: 'What kind of work are you interested in pursuing over the next two years, and why?',
    hint: 'Use "interested in + -ing" (e.g., "interested in building...").',
  },
];

export const LESSON_CATEGORIES = [
  'Subject-Verb Agreement',
  'Prepositions',
  'Grammar Fundamentals',
  'Sentence Formation',
  'Tenses',
  'Vocabulary and Natural Expressions',
];

export const LESSONS = [
  {
    id: 'subject-verb-agreement',
    category: 'Subject-Verb Agreement',
    title: 'Subject-Verb Agreement in Simple Present',
    duration: '5 min',
    level: 'Beginner',
    objective: 'Master singular and plural verb agreement with subjects in everyday present-tense speech.',
    skills: ['Grammar', 'Clarity'],
    activities: ['Read the core rule', 'Compare common mistakes', 'Complete 3 interactive MCQs'],
    intro:
      'In English, the verb must agree in number with its subject. One of the most common spoken mistakes is dropping the -s ending for third-person singular subjects.',
    rule: 'Use a singular verb (-s / -es) with He, She, It, or any singular noun. Use the base verb with I, You, We, They, or plural nouns.',
    examples: [
      { correct: 'He goes to college every day.', note: 'He + goes (singular verb)' },
      { correct: 'She works at a technology company.', note: 'She + works (singular verb)' },
      { correct: 'They go to college together.', note: 'They + go (base verb)' },
      { correct: 'I enjoy learning new languages.', note: 'I + enjoy (base verb)' },
    ],
    commonMistakes: [
      { wrong: 'He go to college.', right: 'He goes to college.' },
      { wrong: 'She don\'t like coffee.', right: 'She doesn\'t like coffee.' },
      { wrong: 'They goes to the office.', right: 'They go to the office.' },
    ],
    exercises: [
      {
        question: 'Choose the correct sentence:',
        options: [
          'He goes to college.',
          'He go to college.',
          'He going to college.',
          'He are go to college.',
        ],
        correctIndex: 0,
        explanation: '"He" is a third-person singular subject, so the simple present verb requires -es: "goes".',
      },
      {
        question: 'Complete the sentence: "They ____ to the library after class."',
        options: ['goes', 'go', 'going', 'is going'],
        correctIndex: 1,
        explanation: '"They" is plural, so we use the base verb "go".',
      },
      {
        question: 'Which sentence is grammatically accurate?',
        options: [
          'She doesn\'t understand the question.',
          'She don\'t understand the question.',
          'She not understand the question.',
          'She doesn\'t understands the question.',
        ],
        correctIndex: 0,
        explanation: 'Use "doesn\'t" + base verb ("understand") for He/She/It in negative simple present sentences.',
      },
    ],
  },
  {
    id: 'prepositions-collocations',
    category: 'Prepositions',
    title: 'Prepositions After Adjectives & Verbs',
    duration: '6 min',
    level: 'Intermediate',
    objective: 'Use accurate preposition + gerund collocations and eliminate unnecessary prepositions.',
    skills: ['Grammar', 'Vocabulary', 'Expression'],
    activities: ['Study verb/adjective collocations', 'Spot direct-translation errors', 'Complete 2 interactive MCQs'],
    intro:
      'Many learners translate prepositions directly from their native language, leading to phrases like "interested to answer" or "discuss about".',
    rule: 'Use "interested in + gerund (-ing)" instead of "interested to + verb". Transitive verbs like "discuss" and "explain" take a direct object without "about".',
    examples: [
      { correct: 'I am interested in learning English.', note: 'interested + in + -ing' },
      { correct: 'We need to discuss the project timeline.', note: 'discuss + object (no "about")' },
      { correct: 'She is good at solving problems.', note: 'good + at + -ing' },
    ],
    commonMistakes: [
      { wrong: 'I am not interested to answer this question.', right: 'I am not interested in answering this question.' },
      { wrong: 'Let\'s discuss about the plan.', right: 'Let\'s discuss the plan.' },
    ],
    exercises: [
      {
        question: 'Select the natural and grammatically correct sentence:',
        options: [
          'I am not interested in answering this question.',
          'I am not interested to answer this question.',
          'I am not interested for answer this question.',
          'I am not interested on answering this question.',
        ],
        correctIndex: 0,
        explanation: '"Interested" always pairs with "in" followed by a noun or gerund (-ing).',
      },
      {
        question: 'Which sentence is correct?',
        options: [
          'We will discuss about the budget tomorrow.',
          'We will discuss the budget tomorrow.',
          'We will discuss on the budget tomorrow.',
          'We will discussing the budget tomorrow.',
        ],
        correctIndex: 1,
        explanation: '"Discuss" does not take "about"; it connects directly to its object ("the budget").',
      },
    ],
  },
  {
    id: 'grammar-fundamentals',
    category: 'Grammar Fundamentals',
    title: 'Action Verbs vs. "Be" Verbs',
    duration: '4 min',
    level: 'Beginner',
    objective: 'Distinguish action/stative verbs from "be" verbs in simple present statements.',
    skills: ['Grammar', 'Clarity'],
    activities: ['Review action vs. be verbs', 'Analyze common mistakes', 'Complete interactive check'],
    intro:
      'A frequent mistake in spoken English is adding "am/is/are" before an action verb in the simple present, such as saying "I am agree".',
    rule: 'Do not use "am/is/are" before a base action verb. Use "am/is/are" only with adjectives, nouns, or -ing continuous verbs.',
    examples: [
      { correct: 'I agree with your point.', note: '"Agree" is a verb, not an adjective' },
      { correct: 'I don\'t agree with that approach.', note: 'Use "don\'t" to negate action verbs' },
      { correct: 'I am happy to help.', note: '"Happy" is an adjective, so "am" is required' },
    ],
    commonMistakes: [
      { wrong: 'I am agree with you.', right: 'I agree with you.' },
      { wrong: 'I am not know the answer.', right: 'I don\'t know the answer.' },
    ],
    exercises: [
      {
        question: 'Choose the correct way to express agreement:',
        options: [
          'I am agree with your idea.',
          'I agree with your idea.',
          'I agreeing with your idea.',
          'I am agreed with your idea.',
        ],
        correctIndex: 1,
        explanation: '"Agree" is an action/stative verb, so it does not take "am".',
      },
    ],
  },
  {
    id: 'sentence-formation',
    category: 'Sentence Formation',
    title: 'Clear & Polite Clause Structure',
    duration: '5 min',
    level: 'Intermediate',
    objective: 'Structure polite, clear multi-clause responses without abrupt phrasing.',
    skills: ['Clarity', 'Expression', 'Relevance'],
    activities: ['Learn polite softeners', 'Compare abrupt vs. natural clauses', 'Complete scenario MCQ'],
    intro:
      'Combining clauses clearly makes your speech sound confident and polite rather than abrupt or confusing.',
    rule: 'Use clear connectors ("and", "but", "so") and softeners ("I\'m not sure", "I\'d rather not") to link ideas smoothly.',
    examples: [
      { correct: 'I\'m not sure I understand what you mean, and I\'d rather not answer that.', note: 'Polite, clear, and well-structured' },
      { correct: 'Could you please clarify your question?', note: 'Direct and polite request' },
    ],
    commonMistakes: [
      { wrong: 'I don\'t know what you are speaking.', right: 'I\'m not sure what you mean.' },
    ],
    exercises: [
      {
        question: 'Which sentence politely declines to answer while asking for clarity?',
        options: [
          'I don\'t know what you are speaking and I am not interested to answer.',
          'I\'m not sure I understand what you mean, and I\'d rather not answer that question.',
          'You are speaking unclear and I no answer.',
          'What you speaking? I not interested.',
        ],
        correctIndex: 1,
        explanation: 'This version uses natural phrasing ("what you mean") and a polite refusal ("I\'d rather not").',
      },
    ],
  },
  {
    id: 'tenses-overview',
    category: 'Tenses',
    title: 'Simple Present vs. Present Continuous',
    duration: '5 min',
    level: 'Beginner',
    objective: 'Choose accurately between habitual Simple Present and in-the-moment Present Continuous.',
    skills: ['Grammar', 'Fluency'],
    activities: ['Contrast habits vs. live actions', 'Review tense errors', 'Complete tense MCQ'],
    intro:
      'Knowing when to use Simple Present versus Present Continuous prevents confusion between habits and actions happening right now.',
    rule: 'Use Simple Present for habits, facts, and routines. Use Present Continuous (am/is/are + -ing) for actions happening at this exact moment.',
    examples: [
      { correct: 'I work from home on Fridays.', note: 'Habit / routine (Simple Present)' },
      { correct: 'I am working on a presentation right now.', note: 'Happening now (Present Continuous)' },
    ],
    commonMistakes: [
      { wrong: 'I am going to college every day.', right: 'I go to college every day.' },
    ],
    exercises: [
      {
        question: 'Which tense fits a daily habit?',
        options: [
          'She drinks coffee every morning.',
          'She is drinking coffee every morning.',
          'She drinking coffee every morning.',
          'She drink coffee every morning.',
        ],
        correctIndex: 0,
        explanation: 'Daily habits use the Simple Present ("drinks").',
      },
    ],
  },
  {
    id: 'vocabulary-natural-expressions',
    category: 'Vocabulary and Natural Expressions',
    title: 'Eliminating Redundant & Unnatural Phrases',
    duration: '4 min',
    level: 'Intermediate',
    objective: 'Replace redundant word pairs and unnatural literal translations with crisp phrasing.',
    skills: ['Vocabulary', 'Expression'],
    activities: ['Spot redundant pairs', 'Learn natural alternatives', 'Complete vocabulary MCQ'],
    intro:
      'Certain direct translations add unnecessary words or use verbs in ways native speakers do not.',
    rule: 'Avoid redundant pairs like "return back" or "revert back", and use "mean" instead of "speaking" when referring to someone\'s point.',
    examples: [
      { correct: 'Please return the book by Friday.', note: '"Return" already means "give/go back"' },
      { correct: 'What do you mean by that?', note: 'Natural way to ask for clarification' },
    ],
    commonMistakes: [
      { wrong: 'I will return back tomorrow.', right: 'I will return tomorrow.' },
    ],
    exercises: [
      {
        question: 'Which sentence avoids redundancy?',
        options: [
          'I will return back to the office at 3 PM.',
          'I will return to the office at 3 PM.',
          'I will back return to the office at 3 PM.',
          'I returning back to the office at 3 PM.',
        ],
        correctIndex: 1,
        explanation: '"Return" already includes the meaning of "back".',
      },
    ],
  },
];
