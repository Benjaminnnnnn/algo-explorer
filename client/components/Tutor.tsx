import { useEffect, useRef, useState } from 'react';
import { askTutor, type Message } from '../lib/tutor.ts';
import { Icon } from './Icon.tsx';

/** Answers questions about the exact step on screen. `context` describes that step. */
export const Tutor = ({ context }: { context: string }) => {
  const [messages, setMessages] = useState<Message[]>([]),
    [draft, setDraft] = useState(''),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const request = useRef<AbortController>(null),
    log = useRef<HTMLDivElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [messages, failed]);

  const ask = async (question: string) => {
    if (!question.trim() || busy) return;
    const history: Message[] = [
      ...messages.filter((m) => m.content),
      { role: 'user', content: question.trim() },
    ];
    let answer = '';
    setMessages([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setFailed(false);
    setBusy(true);
    const controller = (request.current = new AbortController());
    try {
      await askTutor(
        history.slice(-9),
        context,
        (text) => {
          answer += text;
          setMessages([...history, { role: 'assistant', content: answer }]);
        },
        controller.signal,
      );
      if (!answer) throw new Error('Empty answer');
    } catch {
      if (controller.signal.aborted) return;
      if (!answer) setMessages(history);
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <section className={messages.length ? 'tutor open' : 'tutor'} aria-label="AI tutor">
      {messages.length > 0 && (
        <div className="log" ref={log} role="log" aria-busy={busy} tabIndex={0}>
          {messages.map((m, i) => (
            <p key={i} className={m.role}>
              {m.content || 'Thinking…'}
            </p>
          ))}
          {failed && <p className="failed">The tutor isn't available right now. Try again in a moment.</p>}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <button type="button" className="explain" disabled={busy} onClick={() => ask('Explain this step.')}>
          Explain this step
        </button>
        <div>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={400}
            placeholder="Ask the AI tutor"
            aria-label="Ask the AI tutor"
          />
          <button aria-label="Ask" disabled={busy || !draft.trim()}>
            <Icon name="send" />
          </button>
        </div>
      </form>
    </section>
  );
};
