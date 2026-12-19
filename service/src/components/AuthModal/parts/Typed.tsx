import styles from '../AuthModal.module.css';

export default function Typed({ text, caret }: { text: string; caret: boolean }) {
  return (
    <span aria-hidden="true">
      {[...text.matchAll(/\S+|\s+/g)].map(({ 0: token, index }) =>
        /\s/.test(token) ? (
          <span key={index}> </span>
        ) : (
          <span key={index} className={styles.word}>
            {[...token].map((char, i) => (
              <span key={i} className={styles.char}>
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
