export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/** Streams the tutor's answer. The key, the model and the instructions all stay on the server (see api/tutor.js). */
export const askTutor = async (
  messages: Message[],
  context: string,
  onText: (text: string) => void,
  signal: AbortSignal,
) => {
  const response = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, context }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error(`Tutor replied with ${response.status}`);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    const lines = (buffer + value).split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const data = line.startsWith('data:') ? line.slice(5).trim() : '';
      if (!data || data === '[DONE]') continue;
      const text = JSON.parse(data).choices?.[0]?.delta?.content;
      if (text) onText(text);
    }
  }
};
