import styles from '../AuthModal.module.css';

export default function Typed({ text, caret }: { text: string; caret: boolean }) {
  const tokens = [...text.matchAll(/\S+|\s+/g)];

  return (
    <span aria-hidden="true">
      {tokens.map(({ 0: token, index }) =>
        /\s/.test(token) ? (
          <span key={index}> </span>
        ) : (
          <span className={styles.word}
            key={index}
          >
            {[...token].map((char, i) => (
              <span className={styles.char}
                key={i}
              >
                {char}
              </span>
            ))}
          </span>
        ),
      )}
      {caret && <span className={styles.caret} />}
    </span>
  );
}
