import React, { useEffect, useState } from 'react';

/**
 * Word-by-word cinematic typography entrance.
 */
export default function WordReveal({ text, className = '', delayStep = 55 }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const words = text.split(' ');

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span
          key={idx}
          style={{ transitionDelay: `${idx * delayStep}ms` }}
          className={`inline-block transition-all duration-700 ease-out mr-[0.26em] ${
            shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
