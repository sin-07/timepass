'use client';

import { useEffect, useRef, useState } from 'react';

type ButtonPosition = {
  left: number;
  top: number;
};

const DEFAULT_POSITION = { left: 0, top: 0 } satisfies ButtonPosition;

export default function Home() {
  const playgroundRef = useRef<HTMLDivElement | null>(null);
  const evasionTimerRef = useRef<number | null>(null);
  const [noPosition, setNoPosition] = useState<ButtonPosition>(DEFAULT_POSITION);
  const [isShaking, setIsShaking] = useState(false);
  const [message, setMessage] = useState('');
  const [isCelebrating, setIsCelebrating] = useState(false);

  useEffect(() => {
    const repositionOnResize = () => moveNoButton();

    moveNoButton();
    window.addEventListener('resize', repositionOnResize);

    return () => {
      window.removeEventListener('resize', repositionOnResize);
      if (evasionTimerRef.current !== null) {
        window.clearTimeout(evasionTimerRef.current);
      }
    };
  }, []);

  function triggerEvasion() {
    moveNoButton();
    setIsShaking(true);

    if (evasionTimerRef.current !== null) {
      window.clearTimeout(evasionTimerRef.current);
    }

    evasionTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
    }, 260);
  }

  function moveNoButton() {
    const playground = playgroundRef.current;

    if (!playground) {
      return;
    }

    const playgroundRect = playground.getBoundingClientRect();
    const buttonWidth = 150;
    const buttonHeight = 56;
    const padding = 16;

    const maxLeft = Math.max(padding, playgroundRect.width - buttonWidth - padding);
    const maxTop = Math.max(padding, playgroundRect.height - buttonHeight - padding);

    const left = padding + Math.random() * (maxLeft - padding);
    const top = padding + Math.random() * (maxTop - padding);

    setNoPosition({ left, top });
  }

  function onYes() {
    setIsCelebrating(true);
    setMessage('Yes is the only answer I hoped for. You just made this moment unforgettable.');
  }

  return (
    <main className="page-shell">
      <section className={`proposal-card ${isCelebrating ? 'proposal-card--celebrate' : ''}`}>
        <div className="ribbon">A tiny question from the heart</div>
        <h1>Will you be my girlfriend?</h1>
        <p>
          I built this page for one answer only. The Yes button is brave. The No button is dramatic,
          slippery, and refuses to sit still.
        </p>

        <div className="playground" ref={playgroundRef} aria-label="Choose yes or no">
          <button className="button button--yes" type="button" onClick={onYes}>
            Yes
          </button>
          <button
            className={`button button--no ${isShaking ? 'button--shake' : ''}`}
            type="button"
            aria-label="No, but this answer keeps moving away"
            onMouseEnter={triggerEvasion}
            onPointerEnter={triggerEvasion}
            onPointerMove={(event) => {
              const button = event.currentTarget.getBoundingClientRect();
              const dx = event.clientX - (button.left + button.width / 2);
              const dy = event.clientY - (button.top + button.height / 2);
              const distance = Math.hypot(dx, dy);

              if (distance < 110) {
                triggerEvasion();
              }
            }}
            onPointerDown={(event) => {
              event.preventDefault();
              triggerEvasion();
            }}
            onClick={(event) => {
              event.preventDefault();
              triggerEvasion();
            }}
            style={{
              left: `${noPosition.left}px`,
              top: `${noPosition.top}px`,
            }}
          >
            No
          </button>
        </div>

        <div className="result" aria-live="polite">
          {message || 'Pick carefully. The wrong answer will run away.'}
        </div>
      </section>
    </main>
  );
}