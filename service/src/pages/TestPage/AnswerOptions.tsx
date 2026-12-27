import { useMessages } from '../../i18n';
import type { ResponseScale } from '../../types';
import styles from './TestPage.module.css';

interface Props {
  options: Extract<ResponseScale, { mode: 'discrete' }>['options'];
  value?: number;
  onChange: (value: number) => void;
}

export default function AnswerOptions({ options, value, onChange }: Props) {
  const { TEST_INTRO, TEST_TEXTS } = useMessages();

  if (options.length > 7) {
    return (
      <select
        className={styles.select}
        aria-label={TEST_TEXTS.answer}
        value={value ?? ''}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        <option value="" disabled>{TEST_INTRO.choose}</option>
        {options.map((option) => (
          <option key={option.raw_value} value={option.value}>{option.label}</option>
        ))}
      </select>
    );
  }

  return (
    <div role="radiogroup" aria-label={TEST_TEXTS.answer} className={styles.options}>
      {options.map((option) => (
        <label key={option.raw_value} className={styles.option}>
          <input
            type="radio"
            name="answer"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
