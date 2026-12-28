import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { updateProfile } from '../../../api/authService/auth';
import { syncConsent } from '../../../api/authService/session';
import { useMessages } from '../../../i18n';

import ProfileIcon from './ProfileIcon';

import styles from '../Profile.module.css';

interface Props {
  enabled: boolean;
  disabled: boolean;
  isUpdating: boolean;
  onUpdatingChange: (updating: boolean) => void;
}

export default function AiConsent({ enabled, disabled, isUpdating, onUpdatingChange }: Props) {
  const { PROFILE_TEXTS } = useMessages();
  const navigate = useNavigate();
  const { hash, state } = useLocation();
  const [consentError, setConsentError] = useState<'aiSaveError' | 'aiSyncError'>();

  const isConsentTarget = hash === '#ai-analysis';
  const showBackToResult = isConsentTarget && Number.isSafeInteger(state?.testId);

  const handleToggleConsent = async () => {
    onUpdatingChange(true);
    setConsentError(undefined);
    try {
      const updated = await updateProfile({ ai_consent: !enabled });
      if (updated.aiConsent === enabled) return setConsentError('aiSaveError');
      await syncConsent(updated.id, updated.aiConsent).catch(() => setConsentError('aiSyncError'));
    } catch {
      setConsentError('aiSaveError');
    } finally {
      onUpdatingChange(false);
    }
  };

  return (
    <div className={styles.setting}>
      <button className={`${styles.row} ${styles.action} ${styles.aiSwitch}`}
        type="button"
        id="ai-analysis"
        role="switch"
        aria-checked={enabled}
        aria-busy={isUpdating}
        disabled={isUpdating || disabled}
        aria-describedby="ai-details"
        autoFocus={isConsentTarget}
        onClick={handleToggleConsent}
      >
        <span className={styles.label}>
          <ProfileIcon name="ai" />
          {PROFILE_TEXTS.aiConsent}
        </span>
        <span className={styles.track}
          aria-hidden="true"
        >
          <ProfileIcon name="ai" />
          <span className={styles.thumb} />
        </span>
      </button>
      <p className={styles.aiDetails}
        id="ai-details"
      >
        {PROFILE_TEXTS.aiDetails}
      </p>
      {consentError && (
        <p className={styles.error}
          role="alert"
        >
          {PROFILE_TEXTS[consentError]}
        </p>
      )}
      {showBackToResult && (
        <button className={styles.backToResult}
          type="button"
          disabled={isUpdating}
          onClick={() => navigate(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2" />
          </svg>
          {PROFILE_TEXTS.backToResult}
        </button>
      )}
    </div>
  );
}
