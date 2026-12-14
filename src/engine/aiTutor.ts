import type { DrillItem, UserSettings } from '../types';

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function askByokTutor(
  settings: UserSettings,
  history: TutorMessage[],
  userPrompt: string
): Promise<string> {
  const key = settings.aiApiKey.trim();
  if (!key) {
    throw new Error('Add a Gemini or OpenAI API key in Settings to use the optional BYOK AI Tutor.');
  }

  const systemPrompt =
    'You are a concise, encouraging Tagalog linguist and tutor for BilisTagalog. ' +
    'Always provide accurate Tagalog with optional stress marks, an English translation, ' +
    'and a brief 1-sentence breakdown of root words, affixes (-um-, mag-, -in, i-, -an), or ang/ng/sa markers. Keep responses practical and crisp.';

  if (settings.aiProvider === 'gemini') {
    const contents = [
      ...history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: userPrompt }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini API request failed (${res.status}). Check your API key in Settings.`);
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No response returned.';
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API request failed (${res.status}). Check your API key in Settings.`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content ?? 'No response returned.';
}

export async function generateCustomDrillsByok(
  settings: UserSettings,
  topic: string
): Promise<DrillItem[]> {
  const prompt = `Generate exactly 5 practical Tagalog typing drills about "${topic}". Return ONLY valid JSON array (no markdown fences) where each object has:
  {"prompt":"English prompt","targetTL":"plain Tagalog","targetTLStressed":"Tagalog with stress marks","acceptedAnswers":["plain Tagalog"],"englishTranslation":"English","hint":"root/affix hint","root":"root word","grammarNote":"1 short explanation"}.`;

  const raw = await askByokTutor(settings, [], prompt);
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned) as Array<{
    prompt: string;
    targetTL: string;
    targetTLStressed?: string;
    acceptedAnswers?: string[];
    englishTranslation: string;
    hint: string;
    root?: string;
    grammarNote: string;
  }>;

  return parsed.slice(0, 5).map((item, idx) => ({
    id: `byok-${Date.now()}-${idx}`,
    type: 'en_to_tl',
    prompt: item.prompt,
    targetTL: item.targetTL,
    targetTLStressed: item.targetTLStressed ?? item.targetTL,
    acceptedAnswers: item.acceptedAnswers?.length ? item.acceptedAnswers : [item.targetTL],
    englishTranslation: item.englishTranslation,
    hint: item.hint,
    root: item.root,
    grammarNote: item.grammarNote,
    skillAxis: 'vocabulary',
  }));
}
