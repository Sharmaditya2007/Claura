// Serverless AI Evaluation Endpoint for Clario Exercises:
// Supports: roleplay_turn, roleplay_summary, rapid_fire, say_it_again,
//           boundary_builder, story_30s, finish_sentence

const TIMEOUT_MS = 18000;

async function callGeminiJSON(promptText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    clearTimeout(timeout);
    if (!response.ok) return null;
    const json = await response.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

// --- Rule-Based Fallbacks (transparently flagged with mode: 'fallback') ---

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function overlapRatio(a, b) {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let hits = 0;
  setA.forEach((w) => {
    if (setB.has(w)) hits += 1;
  });
  return hits / Math.min(setA.size, setB.size);
}

function fallbackRoleplayTurn(payload) {
  const { scenario, aiRole, history = [], userMessage = '' } = payload;
  const lastUser = userMessage.trim();
  const words = tokenize(lastUser);

  let reply = '';
  if (words.some((w) => ['project', 'app', 'application', 'software', 'ai', 'code', 'built', 'developed'].includes(w))) {
    reply = `That sounds like a practical project. As your ${aiRole}, I'd love to know: what specific problem did it solve, and what was the biggest challenge you faced?`;
  } else if (words.some((w) => ['student', 'college', 'university', 'learn', 'study', 'degree'].includes(w))) {
    reply = `Great background. How has your experience so far prepared you for this ${scenario.toLowerCase()} situation, and what skills are you focusing on next?`;
  } else if (words.some((w) => ['team', 'colleague', 'manager', 'deadline', 'work', 'meeting'].includes(w))) {
    reply = `I appreciate you sharing that perspective. Can you walk me through a specific step you would take first to keep things on track?`;
  } else if (words.some((w) => ['help', 'issue', 'problem', 'refund', 'order', 'service', 'customer'].includes(w))) {
    reply = `Thank you for explaining that clearly. What outcome would feel most fair and helpful to you right now?`;
  } else if (words.length < 4) {
    reply = `Could you elaborate a bit more on that? Giving one concrete detail or example will help me respond better in this ${scenario.toLowerCase()}.`;
  } else {
    reply = `Understood—thank you for explaining "${lastUser.slice(0, 60)}${lastUser.length > 60 ? '...' : ''}". Building on that, how would you handle a follow-up question or unexpected challenge here?`;
  }

  return {
    reply,
    turnCount: history.length + 1,
    mode: 'fallback',
  };
}

function fallbackRoleplaySummary(payload) {
  const { history = [], scenario } = payload;
  const userTurns = history.filter((m) => m.sender === 'user');
  const totalWords = userTurns.reduce((acc, m) => acc + tokenize(m.text).length, 0);
  const avgWords = userTurns.length ? Math.round(totalWords / userTurns.length) : 0;

  const baseScore = Math.min(92, Math.max(45, 50 + userTurns.length * 6 + Math.min(25, avgWords)));

  return {
    overallScore: baseScore,
    overallPerformance:
      userTurns.length >= 2
        ? `You maintained a ${userTurns.length}-turn ${scenario} conversation with an average of ${avgWords} meaningful words per reply.`
        : 'Short session recorded. Try completing 3–5 turns for a deeper conversation assessment.',
    metrics: {
      relevance: Math.min(95, baseScore + 2),
      fluency: Math.min(95, avgWords >= 8 ? baseScore : baseScore - 8),
      vocabulary: Math.min(95, baseScore - 2),
      clarity: Math.min(95, baseScore + 1),
      grammar: Math.min(95, baseScore - 3),
      conversationMaintenance: Math.min(95, userTurns.length >= 3 ? baseScore + 4 : 58),
      confidence: Math.min(95, baseScore),
    },
    strengths: [
      userTurns.length >= 2 ? 'Maintained multi-turn dialogue flow.' : 'Initiated the scenario response.',
      avgWords >= 8 ? 'Provided detailed answers rather than one-word replies.' : 'Kept responses concise.',
    ],
    mistakes:
      avgWords < 7
        ? ['Responses were quite brief—add reasoning or a quick example to sound more natural.']
        : ['Watch for connector variety (e.g., "Additionally", "For instance") between ideas.'],
    correctedExpressions: [
      {
        original: userTurns[0]?.text || 'Sample response',
        improved: 'Use complete clauses with a direct answer followed by one supporting detail.',
      },
    ],
    suggestions: [
      'Acknowledge the other speaker\'s point before introducing your own.',
      'Aim for 2–3 structured sentences per turn.',
    ],
    mode: 'fallback',
  };
}

function fallbackRapidFire(payload) {
  const { question, keywords = [], answer = '', sampleAnswer = '' } = payload;
  const trimmed = answer.trim();
  const words = tokenize(trimmed);

  // Detect obvious off-topic keywords or zero overlap with question + domain keywords
  const qOverlap = overlapRatio(question, trimmed);
  const kwHits = keywords.filter((kw) => trimmed.toLowerCase().includes(kw.toLowerCase())).length;

  let classification = 'partially_relevant';
  let contentScore = 58;
  let speakingScore = Math.min(92, Math.max(50, 55 + words.length * 2));

  if (words.length < 3 || (qOverlap === 0 && kwHits === 0)) {
    classification = 'off_topic';
    contentScore = 22;
  } else if (kwHits >= 2 || (words.length >= 12 && (qOverlap > 0.15 || kwHits >= 1))) {
    classification = 'relevant';
    contentScore = Math.min(94, 72 + kwHits * 6 + Math.min(10, words.length));
  } else {
    classification = 'partially_relevant';
    contentScore = 56 + kwHits * 8;
  }

  const explanations = {
    off_topic: `Your response ("${trimmed}") does not address the question "${question}". Even if spoken fluently, an off-topic answer receives a low content relevance score.`,
    partially_relevant: `Your answer touches on the topic, but it lacks a clear explanation or concrete example to fully answer "${question}".`,
    relevant: `Your answer directly addresses "${question}" with relevant ideas and clear structure.`,
  };

  return {
    classification,
    contentScore,
    speakingScore,
    contentBreakdown: {
      relevance: contentScore,
      completeness: classification === 'relevant' ? contentScore - 2 : Math.max(20, contentScore - 10),
      organization: words.length >= 10 ? 78 : 52,
      examples: trimmed.toLowerCase().includes('example') || trimmed.toLowerCase().includes('instance') ? 85 : 55,
    },
    speakingBreakdown: {
      fluency: speakingScore,
      clarity: Math.min(95, speakingScore + 2),
      continuity: words.length >= 8 ? 82 : 60,
    },
    explanation: explanations[classification],
    improvement:
      classification === 'relevant'
        ? 'Great work! Try adding one more specific real-world example to make it even stronger.'
        : 'Use the 3-Step Method: (1) Direct Answer, (2) Brief Explanation, (3) Concrete Example.',
    hint: `Focus on key ideas related to: ${keywords.slice(0, 4).join(', ') || 'the main question'}.`,
    sampleAnswer:
      sampleAnswer ||
      'Start with a clear direct statement, explain why it matters, and give one short example.',
    mode: 'fallback',
  };
}

function fallbackSayItAgain(payload) {
  const { original = '', attempt = '', alternatives = [] } = payload;
  const normOrig = original.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const normAtt = attempt.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const ratio = overlapRatio(original, attempt);
  const attWords = tokenize(attempt);

  let classification = 'correct_rephrasing';
  let score = 84;
  let feedback = 'Nice rephrasing! You preserved the original meaning using fresh wording.';

  if (!normAtt || attWords.length < 3) {
    classification = 'incorrect_or_unclear';
    score = 30;
    feedback = 'Your sentence is too short or unclear. Write a complete sentence preserving the original meaning.';
  } else if (normOrig === normAtt) {
    classification = 'exact_repetition';
    score = 15;
    feedback = 'You have repeated the original sentence. Try expressing the same meaning using different words.';
  } else if (ratio >= 0.72) {
    classification = 'minor_word_changes';
    score = 52;
    feedback = 'You only changed one or two words. Try restructuring the sentence or using stronger vocabulary.';
  } else if (ratio === 0 && attWords.length >= 3) {
    classification = 'meaning_changed';
    score = 35;
    feedback = 'Your sentence uses different words, but it appears to change the original meaning.';
  }

  return {
    classification,
    score,
    feedback,
    vocabularyHighlight: {
      original: original,
      improved: alternatives[0] || attempt,
      explanation:
        'Using more expressive verbs and polite phrasing elevates your tone while keeping the exact same intent.',
    },
    alternatives: alternatives.length
      ? alternatives
      : [
          'I would be delighted to assist you.',
          'I am glad to offer my help.',
          'It would be my pleasure to help you.',
        ],
    mode: 'fallback',
  };
}

function fallbackBoundaryBuilder(payload) {
  const { scenario = '', response = '', styles = {} } = payload;
  const trimmed = response.trim();
  const lower = trimmed.toLowerCase();
  const words = tokenize(trimmed);

  const politeMarkers = ['please', 'appreciate', 'understand', 'happy to', 'unfortunately', 'thank', 'could we', 'would'];
  const firmMarkers = ['cannot', "can't", 'won\'t', 'need to', 'priority', 'prioritize', 'unable', 'boundary', 'schedule'];
  const harshMarkers = ['shut up', 'stupid', 'idiot', 'hate', 'never bother', 'not my problem'];

  const hasPolite = politeMarkers.some((m) => lower.includes(m));
  const hasFirm = firmMarkers.some((m) => lower.includes(m));
  const isHarsh = harshMarkers.some((m) => lower.includes(m));

  const clarity = words.length >= 6 ? 84 : 55;
  const assertiveness = hasFirm ? 86 : 58;
  const respectfulness = isHarsh ? 20 : hasPolite ? 88 : 70;
  const relevance = words.length >= 5 ? 82 : 50;
  const directness = hasFirm || words.length >= 6 ? 80 : 55;

  const overallScore = Math.round((clarity + assertiveness + respectfulness + relevance + directness) / 5);

  return {
    overallScore,
    metrics: { clarity, assertiveness, respectfulness, relevance, directness },
    assessment: isHarsh
      ? 'Your response comes across as disrespectful. Assertive communication sets firm limits while remaining calm and respectful.'
      : hasPolite && hasFirm
      ? 'Strong balanced boundary! You stated your limit clearly while maintaining a respectful, professional tone.'
      : 'Good start. Pair a polite acknowledgment with a clear, direct statement of what you can or cannot do.',
    improvement:
      hasFirm
        ? 'Consider adding a brief collaborative alternative if appropriate (e.g., suggesting another time).'
        : 'State your boundary directly (e.g., "I cannot take this on right now because...") without over-apologizing.',
    styles,
    scenario,
    mode: 'fallback',
  };
}

function fallbackStoryOrSentence(modeType, payload) {
  const { prompt = '', response = '', sampleCompletion = '' } = payload;
  const trimmed = response.trim();
  const words = tokenize(trimmed);
  const hasPunctuation = /[.!?]$/.test(trimmed);

  const fluency = Math.min(94, Math.max(45, 50 + words.length * 2));
  const clarity = hasPunctuation ? 84 : 74;
  const vocabulary = new Set(words).size >= 10 ? 84 : 68;
  const grammar = /^[A-Z]/.test(trimmed) ? 82 : 70;
  const score = Math.round((fluency + clarity + vocabulary + grammar) / 4);

  return {
    score,
    metrics: { fluency, clarity, vocabulary, grammar },
    assessment:
      modeType === 'story_30s'
        ? words.length >= 18
          ? 'Strong storytelling flow with clear progression and detail.'
          : 'Try expanding your story with a clear beginning, middle, and takeaway.'
        : words.length >= 5
        ? 'Natural and grammatically coherent completion.'
        : 'Add a bit more detail to make the completed sentence expressive.',
    suggestion:
      modeType === 'story_30s'
        ? 'Use time connectors like "At first", "Suddenly", and "In the end" to structure your 30-second story.'
        : `Example completion: "${sampleCompletion || prompt + ' because it helps everyone stay aligned.'}"`,
    mode: 'fallback',
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type, payload } = req.body || {};
  if (!type || !payload) {
    return res.status(400).json({ error: 'Missing evaluation type or payload.' });
  }

  if (type === 'roleplay_turn') {
    const { scenario, aiRole, userRole, difficulty, history = [], userMessage } = payload;
    const prompt = `You are acting as "${aiRole}" in a "${scenario}" (${difficulty} level). The user is "${userRole}".
Conversation history:
${history.map((m) => `${m.sender === 'ai' ? aiRole : userRole}: ${m.text}`).join('\n')}
${userRole}: ${userMessage}

Respond ONLY as ${aiRole} in character, remembering previous messages and asking a relevant follow-up question. Never give generic coaching advice mid-conversation.
Return JSON: { "reply": "string" }`;

    const ai = await callGeminiJSON(prompt);
    if (ai && typeof ai.reply === 'string') {
      return res.status(200).json({ reply: ai.reply, mode: 'ai' });
    }
    return res.status(200).json(fallbackRoleplayTurn(payload));
  }

  if (type === 'roleplay_summary') {
    const { scenario, aiRole, userRole, difficulty, history = [] } = payload;
    const prompt = `Evaluate this ${difficulty} ${scenario} role play (${userRole} speaking with ${aiRole}).
Transcript:
${history.map((m) => `${m.sender === 'ai' ? aiRole : userRole}: ${m.text}`).join('\n')}

Return ONLY valid JSON:
{
  "overallScore": number (0-100),
  "overallPerformance": "string",
  "metrics": { "relevance": number, "fluency": number, "vocabulary": number, "clarity": number, "grammar": number, "conversationMaintenance": number, "confidence": number },
  "strengths": ["string"],
  "mistakes": ["string"],
  "correctedExpressions": [{ "original": "string", "improved": "string" }],
  "suggestions": ["string"]
}`;
    const ai = await callGeminiJSON(prompt);
    if (ai && typeof ai.overallScore === 'number' && ai.metrics) {
      return res.status(200).json({ ...ai, mode: 'ai' });
    }
    return res.status(200).json(fallbackRoleplaySummary(payload));
  }

  if (type === 'rapid_fire') {
    const { question, difficulty, answer, sampleAnswer } = payload;
    const prompt = `Evaluate this Rapid Fire answer (${difficulty} level).
Question: "${question}"
User Answer: "${answer}"

Classify strictly as "relevant", "partially_relevant", or "off_topic".
IMPORTANT: Keep contentScore (relevance/completeness) separate from speakingScore (fluency/clarity). An off-topic fluent answer MUST get a low contentScore (<35).
Return ONLY valid JSON:
{
  "classification": "relevant" | "partially_relevant" | "off_topic",
  "contentScore": number (0-100),
  "speakingScore": number (0-100),
  "contentBreakdown": { "relevance": number, "completeness": number, "organization": number, "examples": number },
  "speakingBreakdown": { "fluency": number, "clarity": number, "continuity": number },
  "explanation": "string",
  "improvement": "string",
  "hint": "string",
  "sampleAnswer": "string"
}`;
    const ai = await callGeminiJSON(prompt);
    if (ai && ai.classification && typeof ai.contentScore === 'number') {
      return res.status(200).json({ ...ai, sampleAnswer: ai.sampleAnswer || sampleAnswer, mode: 'ai' });
    }
    return res.status(200).json(fallbackRapidFire(payload));
  }

  if (type === 'say_it_again') {
    const { original, attempt, difficulty, alternatives } = payload;
    const prompt = `Evaluate this "Say It Again" rephrasing (${difficulty} level).
Original sentence: "${original}"
User's rephrased attempt: "${attempt}"

Classify strictly as one of: "exact_repetition", "minor_word_changes", "correct_rephrasing", "meaning_changed", "incorrect_or_unclear".
Return ONLY valid JSON:
{
  "classification": "string",
  "score": number (0-100),
  "feedback": "string",
  "vocabularyHighlight": { "original": "string", "improved": "string", "explanation": "string" },
  "alternatives": ["string", "string", "string"]
}`;
    const ai = await callGeminiJSON(prompt);
    if (ai && ai.classification && typeof ai.score === 'number') {
      return res.status(200).json({
        ...ai,
        alternatives: Array.isArray(ai.alternatives) && ai.alternatives.length ? ai.alternatives : alternatives,
        mode: 'ai',
      });
    }
    return res.status(200).json(fallbackSayItAgain(payload));
  }

  if (type === 'boundary_builder') {
    const { scenario, context, response, styles } = payload;
    const prompt = `Evaluate this Boundary Builder response.
Scenario: "${scenario}" — ${context}
User Response: "${response}"

Evaluate clarity, assertiveness, respectfulness, relevance, directness (0-100). Never encourage aggressive/disrespectful speech.
Return ONLY valid JSON:
{
  "overallScore": number,
  "metrics": { "clarity": number, "assertiveness": number, "respectfulness": number, "relevance": number, "directness": number },
  "assessment": "string",
  "improvement": "string"
}`;
    const ai = await callGeminiJSON(prompt);
    if (ai && typeof ai.overallScore === 'number' && ai.metrics) {
      return res.status(200).json({ ...ai, styles, scenario, mode: 'ai' });
    }
    return res.status(200).json(fallbackBoundaryBuilder(payload));
  }

  if (type === 'story_30s' || type === 'finish_sentence') {
    const { prompt: stem, response, difficulty, sampleCompletion } = payload;
    const prompt = `Evaluate this ${type === 'story_30s' ? '30-Second Story' : 'Sentence Completion'} (${difficulty} level).
Prompt: "${stem}"
User Response: "${response}"
Return ONLY valid JSON:
{
  "score": number (0-100),
  "metrics": { "fluency": number, "clarity": number, "vocabulary": number, "grammar": number },
  "assessment": "string",
  "suggestion": "string"
}`;
    const ai = await callGeminiJSON(prompt);
    if (ai && typeof ai.score === 'number' && ai.metrics) {
      return res.status(200).json({ ...ai, mode: 'ai' });
    }
    return res.status(200).json(fallbackStoryOrSentence(type, { prompt: stem, response, sampleCompletion }));
  }

  return res.status(400).json({ error: `Unsupported evaluation type: ${type}` });
}
