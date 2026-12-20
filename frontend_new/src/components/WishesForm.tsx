import { useId, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import './WishesForm.css';

const wishesPaperStyle = {
  '--paper-texture': `url("${import.meta.env.BASE_URL}images/paper/blush-cotton.svg")`,
  '--paper-grain': `url("${import.meta.env.BASE_URL}images/paper/fine-grain.svg")`,
} as CSSProperties;

const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 1500;
const REQUEST_TIMEOUT_MS = 20_000;

type SubmissionState = 'idle' | 'submitting' | 'success' | 'failure';
type WishesResponse = {
  success?: unknown;
  requestId?: unknown;
};

function createRequestId() {
  return window.crypto.randomUUID();
}

export default function WishesForm() {
  const inFlightRef = useRef(false);
  const uniqueId = useId().replace(/:/g, '');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submissionState, setSubmissionState] = useState<SubmissionState>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlightRef.current || submissionState === 'success') return;

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) {
      setSubmissionState('failure');
      setStatusMessage('Please enter your name and a wedding wish before submitting.');
      return;
    }
    if (trimmedName.length > MAX_NAME_LENGTH || trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      setSubmissionState('failure');
      setStatusMessage('Please shorten your name or message and try again.');
      return;
    }

    const requestId = createRequestId();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    inFlightRef.current = true;
    setSubmissionState('submitting');
    setStatusMessage('Sending your wish…');

    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, name: trimmedName, message: trimmedMessage, website }),
        signal: controller.signal,
      });

      let result: WishesResponse;
      try {
        result = await response.json() as WishesResponse;
      } catch {
        throw new Error('unconfirmed');
      }

      if (!response.ok || result.success !== true || result.requestId !== requestId) {
        throw new Error('rejected');
      }

      setName(trimmedName);
      setMessage(trimmedMessage);
      setSubmissionState('success');
      setStatusMessage('Thank you for your lovely wishes. They mean so much to us.');
    } catch (error) {
      setSubmissionState('failure');
      if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
        setStatusMessage('We could not confirm delivery in time. Your message is still here; please try again if you’d like.');
      } else if (error instanceof Error && error.message === 'unconfirmed') {
        setStatusMessage('We could not confirm delivery. Your message is still here; please try again if you’d like.');
      } else {
        setStatusMessage('We could not submit your wish just now. Your message is still here; please try again.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      inFlightRef.current = false;
    }
  };

  const handleSendAnotherWish = () => {
    setName('');
    setMessage('');
    setWebsite('');
    setStatusMessage('');
    setSubmissionState('idle');
  };

  const isSubmitting = submissionState === 'submitting';
  const isComplete = submissionState === 'success';

  return (
    <section className="wishes-section" style={wishesPaperStyle} aria-labelledby={`${uniqueId}-title`}>
      <div className="wishes-inner">
        <p className="wishes-eyebrow">With love, always</p>
        <h2 id={`${uniqueId}-title`}>A Little Note of Love</h2>
        <p className="wishes-intro">If you’d like to leave us a message, we’d love to hear from you.</p>
        <span className="wishes-divider" aria-hidden="true"><i /><span>❧</span><i /></span>

        <form className="wishes-form" onSubmit={handleSubmit}>
          <div className="wishes-field">
            <label htmlFor={`${uniqueId}-name`}>Your name</label>
            <input
              id={`${uniqueId}-name`}
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="name"
              required
              disabled={isSubmitting || isComplete}
            />
          </div>

          <div className="wishes-field">
            <label htmlFor={`${uniqueId}-message`}>Your wedding wish</label>
            <textarea
              id={`${uniqueId}-message`}
              name="message"
              value={message}
              onChange={(event) => setMessage(event.currentTarget.value)}
              rows={4}
              maxLength={MAX_MESSAGE_LENGTH}
              required
              disabled={isSubmitting || isComplete}
            />
            <span className="wishes-length">{message.length}/{MAX_MESSAGE_LENGTH}</span>
          </div>

          <div className="wishes-honeypot" aria-hidden="true">
            <label htmlFor={`${uniqueId}-website`}>Leave this field empty</label>
            <input
              id={`${uniqueId}-website`}
              name="website"
              type="text"
              value={website}
              onChange={(event) => setWebsite(event.currentTarget.value)}
              autoComplete="off"
              tabIndex={-1}
            />
          </div>

          <button className="wishes-submit" type="submit" disabled={isSubmitting || isComplete}>
            {isSubmitting ? <><span className="wishes-spinner" aria-hidden="true" /> Sending…</> : isComplete ? 'Wish received' : 'Send your wish'}
          </button>

          {statusMessage && (
            <p className={`wishes-status wishes-status--${submissionState}`} role={submissionState === 'failure' ? 'alert' : 'status'} aria-live={submissionState === 'failure' ? 'assertive' : 'polite'}>
              {statusMessage}
            </p>
          )}

          {isComplete && (
            <button className="wishes-submit" type="button" onClick={handleSendAnotherWish}>
              Send another wish
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
