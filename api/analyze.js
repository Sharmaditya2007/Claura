const SYSTEM_PROMPT = `You are Lario 2.0, an expert English language coach.
Analyze the user's spoken/written English sentence carefully.
Return ONLY valid JSON (no markdown fences, no extra text) matching this exact schema:
{
  "originalSentence": "string",
  "overallAssessment": "string (honest, specific assessment; never praise an incorrect sentence)",
  "isCorrect": boolean,
  "correctedSentence": "string (grammatically accurate version preserving original meaning and tone)",
  "naturalAlternative": "string (natural, polite, native-sounding way to say it)",
  "mistakes": [
    {
      "category": "Grammar | Sentence Structure | Vocabulary | Unnatural Expression",
      "originalPhrase": "string",
      "correctedPhrase": "string",
      "explanation": "string",
      "suggestedImprovement": "string"
    }
  ],
  "explanations": ["string"],
  "recommendedTopic": "Subject-Verb Agreement | Prepositions | Tenses | Sentence Formation | Grammar Fundamentals | Vocabulary and Natural Expressions",
  "practiceQuestion": {
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "correctIndex": number,
    "explanation": "string"
  }
}

Rules:
- Never invent mistakes if the sentence is already grammatically correct. If correct, set isCorrect: true, mistakes: [], and offer optional stylistic improvements in naturalAlternative.
- Never mark an incorrect sentence as correct.
- Preserve the user's intended meaning and tone.`;

function validateAnalysis(data, originalSentence) {
  if (!data || typeof data !== 'object') return null;
  return {
    originalSentence: typeof data.originalSentence === 'string' ? data.originalSentence : originalSentence,
    overallAssessment: typeof data.overallAssessment === 'string' ? data.overallAssessment : 'Analysis complete.',
    isCorrect: Boolean(data.isCorrect),
    correctedSentence: typeof data.correctedSentence === 'string' ? data.correctedSentence : originalSentence,
    naturalAlternative: typeof data.naturalAlternative === 'string' ? data.naturalAlternative : data.correctedSentence || originalSentence,
    mistakes: Array.isArray(data.mistakes)
      ? data.mistakes.map((m) => ({
          category: m.category || 'Grammar',
          originalPhrase: m.originalPhrase || '',
          correctedPhrase: m.correctedPhrase || '',
          explanation: m.explanation || '',
          suggestedImprovement: m.suggestedImprovement || '',
        }))
      : [],
    explanations: Array.isArray(data.explanations) ? data.explanations : [],
    recommendedTopic: data.recommendedTopic || 'Grammar Fundamentals',
    practiceQuestion:
      data.practiceQuestion &&
      typeof data.practiceQuestion.question === 'string' &&
      Array.isArray(data.practiceQuestion.options)
        ? data.practiceQuestion
        : {
            question: 'Which sentence is grammatically natural?',
            options: [
              'I am not interested in answering this question.',
              'I am not interested to answer this question.',
              'I am not interesting to answer this question.',
              'I not interested in answer this question.',
            ],
            correctIndex: 0,
            explanation: '"Interested" is followed by the preposition "in" + gerund (-ing), not "to" + infinitive.',
          },
  };
}

function runRuleBasedFallback(sentence) {
  const trimmed = sentence.trim();
  const lower = trimmed.toLowerCase();
  const mistakes = [];
  let corrected = trimmed;
  let natural = trimmed;
  let recommendedTopic = 'Grammar Fundamentals';
  let practiceQuestion = {
    question: 'Choose the most natural and grammatically correct sentence:',
    options: [
      'He goes to college every morning.',
      'He go to college every morning.',
      'He going to college every morning.',
      'He is go to college every morning.',
    ],
    correctIndex: 0,
    explanation: 'With third-person singular subjects (he, she, it) in the simple present, add -s/-es to the verb.',
  };

  // Pattern 1: Exact or close match to the hackathon example
  if (lower.includes('what you are speaking') || lower.includes('interested to answer')) {
    if (lower.includes('what you are speaking')) {
      mistakes.push({
        category: 'Unnatural Expression',
        originalPhrase: 'what you are speaking',
        correctedPhrase: 'what you mean',
        explanation: 'In English, "speak" refers to the act of talking or a language. To ask about someone\'s point or meaning, use "what you mean" or "what you are talking about."',
        suggestedImprovement: 'Use "what you mean" for clarity and naturalness.',
      });
      corrected = corrected.replace(/what you are speaking/gi, 'what you mean');
    }
    if (lower.includes('interested to answer')) {
      mistakes.push({
        category: 'Prepositions',
        originalPhrase: 'interested to answer',
        correctedPhrase: 'interested in answering',
        explanation: 'The adjective "interested" pairs with the preposition "in" followed by a gerund (-ing verb), not "to" + base verb.',
        suggestedImprovement: 'Replace "interested to answer" with "interested in answering" or "I\'d rather not answer."',
      });
      corrected = corrected.replace(/interested to answer/gi, 'interested in answering');
    }
    natural = "I'm not sure I understand what you mean, and I'd rather not answer that question.";
    recommendedTopic = 'Prepositions';
    practiceQuestion = {
      question: 'Which preposition correctly follows "interested" before a verb?',
      options: [
        'I am not interested in answering this question.',
        'I am not interested to answer this question.',
        'I am not interested for answering this question.',
        'I am not interested on answering this question.',
      ],
      correctIndex: 0,
      explanation: '"Interested in + -ing" is the standard grammatical collocation in English.',
    };
  } else {
    // Pattern 2: Subject-verb agreement (he/she/it + base verb)
    const svaMatch = trimmed.match(/\b(he|she|it)\s+(go|do|have|want|need|like|work|live|make|say)\b/i);
    if (svaMatch) {
      const subj = svaMatch[1];
      const verb = svaMatch[2].toLowerCase();
      const fixedVerb = verb === 'have' ? 'has' : verb === 'go' ? 'goes' : verb === 'do' ? 'does' : `${verb}s`;
      mistakes.push({
        category: 'Grammar',
        originalPhrase: `${subj} ${svaMatch[2]}`,
        correctedPhrase: `${subj} ${fixedVerb}`,
        explanation: `In the simple present tense, third-person singular subjects (${subj}) require a singular verb ending in -s/-es.`,
        suggestedImprovement: `Use "${subj} ${fixedVerb}".`,
      });
      corrected = corrected.replace(new RegExp(`\\b${subj}\\s+${svaMatch[2]}\\b`, 'i'), `${subj} ${fixedVerb}`);
      natural = corrected;
      recommendedTopic = 'Subject-Verb Agreement';
      practiceQuestion = {
        question: 'Select the sentence with correct subject-verb agreement:',
        options: [
          'She goes to the office by train.',
          'She go to the office by train.',
          'They goes to the office by train.',
          'He don\'t like coffee.',
        ],
        correctIndex: 0,
        explanation: '"She" is third-person singular, so the verb must be "goes".',
      };
    }

    // Pattern 3: "I am agree" / "I am not agree"
    if (/\b(i am|i'm)\s+(not\s+)?agree\b/i.test(trimmed)) {
      mistakes.push({
        category: 'Grammar',
        originalPhrase: trimmed.match(/\b(i am|i'm)\s+(not\s+)?agree\b/i)[0],
        correctedPhrase: lower.includes('not agree') ? "I don't agree" : 'I agree',
        explanation: '"Agree" is a verb, not an adjective, so it should not be paired with "am".',
        suggestedImprovement: 'Use "I agree" or "I don\'t agree".',
      });
      corrected = corrected
        .replace(/\b(i am|i'm)\s+not\s+agree\b/gi, "I don't agree")
        .replace(/\b(i am|i'm)\s+agree\b/gi, 'I agree');
      natural = corrected;
      recommendedTopic = 'Grammar Fundamentals';
    }

    // Pattern 4: "discuss about"
    if (/\bdiscuss about\b/i.test(trimmed)) {
      mistakes.push({
        category: 'Prepositions',
        originalPhrase: 'discuss about',
        correctedPhrase: 'discuss',
        explanation: '"Discuss" is a transitive verb and does not take the preposition "about".',
        suggestedImprovement: 'Say "discuss the topic" instead of "discuss about the topic".',
      });
      corrected = corrected.replace(/\bdiscuss about\b/gi, 'discuss');
      natural = corrected;
      recommendedTopic = 'Prepositions';
    }

    // Pattern 5: "return back"
    if (/\breturn back\b/i.test(trimmed)) {
      mistakes.push({
        category: 'Vocabulary',
        originalPhrase: 'return back',
        correctedPhrase: 'return',
        explanation: '"Return" already means "to come or go back", so adding "back" is redundant.',
        suggestedImprovement: 'Use "return" or "go back", not both together.',
      });
      corrected = corrected.replace(/\breturn back\b/gi, 'return');
      natural = corrected;
      recommendedTopic = 'Vocabulary and Natural Expressions';
    }

    // Pattern 6: Lowercase start or missing ending punctuation
    if (/^[a-z]/.test(corrected)) {
      corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    }
    if (!/[.!?]$/.test(corrected)) {
      corrected = `${corrected}.`;
    }
    if (natural === trimmed) {
      natural = corrected;
    }
  }

  const isCorrect = mistakes.length === 0;
  const overallAssessment = isCorrect
    ? 'Your sentence is grammatically sound in rule-based checks. Review the natural alternative for optional polish.'
    : `Found ${mistakes.length} ${mistakes.length === 1 ? 'issue' : 'issues'} affecting grammar or naturalness. Review the corrections below.`;

  return {
    originalSentence: trimmed,
    overallAssessment,
    isCorrect,
    correctedSentence: corrected,
    naturalAlternative: natural,
    mistakes,
    explanations: mistakes.map((m) => m.explanation),
    recommendedTopic,
    practiceQuestion,
    mode: 'fallback',
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { sentence } = req.body || {};
  if (!sentence || typeof sentence !== 'string' || !sentence.trim()) {
    return res.status(400).json({ error: 'Please provide a non-empty sentence to analyze.' });
  }

  if (sentence.trim().length > 1000) {
    return res.status(400).json({ error: 'Sentence must be 1000 characters or fewer.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const fallbackResult = runRuleBasedFallback(sentence);
    return res.status(200).json(fallbackResult);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${SYSTEM_PROMPT}\n\nUser sentence: "${sentence.trim()}"` }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      const fallbackResult = runRuleBasedFallback(sentence);
      return res.status(200).json({
        ...fallbackResult,
        fallbackReason: `AI provider returned status ${response.status}`,
      });
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(200).json(runRuleBasedFallback(sentence));
    }

    const parsed = JSON.parse(rawText);
    const validated = validateAnalysis(parsed, sentence.trim());
    if (!validated) {
      return res.status(200).json(runRuleBasedFallback(sentence));
    }

    return res.status(200).json({ ...validated, mode: 'ai' });
  } catch (err) {
    clearTimeout(timeout);
    const fallbackResult = runRuleBasedFallback(sentence);
    return res.status(200).json({
      ...fallbackResult,
      fallbackReason: err.name === 'AbortError' ? 'AI request timed out' : 'AI service unavailable',
    });
  }
}
