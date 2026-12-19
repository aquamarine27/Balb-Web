import { useMessages } from '../../i18n';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';

import { getErrorCode, updateProfile } from '../../api/authService/auth';
import { syncConsent } from '../../api/authService/session';
import Avatar from '../../components/Avatar/Avatar';
import { EASE } from '../../constants';
import { validateUsername } from '../../utils/validateUsername';
import { useAuth } from '../../hooks/useAuth';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSize } from '../../hooks/useSize';
import AvatarPicker from './AvatarPicker';
import styles from './Profile.module.css';

const ICONS = {
  ai: 'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1Q19.5 5 23 5.5Q19.5 6 19 10Q18.5 6 15 5.5Q18.5 5 19 1Z',
  name: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 5h3m-3 3h3m-3 3h2m-9 1v-1a2 2 0 0 1 4 0v1m0-7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  email: 'M3 6h18v12H3z M3 6l9 7 9-7 M3 18l6-6m6 0 6 6',
  resetPassword: 'M9 13a5 5 0 1 1 6 0v3h-2v2h2v2l-3 2-3-2Zm4-5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  saved: 'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z',
};

function ProfileIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function Profile() {
  const { PROFILE_ERRORS, PROFILE_TEXTS, SEO } = useMessages();
  const { user, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { hash, state } = useLocation();
  const [consentError, setConsentError] = useState<'aiSaveError' | 'aiSyncError'>();
  const [updatingConsent, setUpdatingConsent] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<'input' | 'submit' | keyof typeof PROFILE_ERRORS | 'saveError'>();
  const error = nameError === 'input' || nameError === 'submit'
    ? validateUsername(name, nameError)
    : nameError === 'saveError' ? PROFILE_TEXTS.saveError : nameError && PROFILE_ERRORS[nameError];
  const [saving, setSaving] = useState(false);
  const [choosingAvatar, setChoosingAvatar] = useState(false);
  const [nameContentRef, nameContentSize] = useSize<HTMLDivElement>();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const nameTransition = { duration: reducedMotion ? 0 : 0.45, ease: EASE };
  usePageMeta(SEO.profile);

  if (!user) return null;

  const toggleConsent = async () => {
    setUpdatingConsent(true);
    setConsentError(undefined);
    try {
      const updated = await updateProfile({ ai_consent: !user.aiConsent });
      if (updated.aiConsent === user.aiConsent) return setConsentError('aiSaveError');
      await syncConsent(updated.id, updated.aiConsent).catch(() => setConsentError('aiSyncError'));
    } catch {
      setConsentError('aiSaveError');
    } finally {
      setUpdatingConsent(false);
    }
  };

  const handleSignOut = async () => {
    setLeaving(true);
    await signOut();
    navigate('/', { replace: true });
  };

  const startEdit = () => {
    setName(user.username);
    setNameError(undefined);
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const next = name.trim();
    if (validateUsername(next)) return setNameError('submit');
    if (next === user.username) return setEditing(false);

    setSaving(true);
    try {
      signIn(await updateProfile({ username: next }));
      setEditing(false);
    } catch (err) {
      const code = getErrorCode(err);
      setNameError(code === 'username_taken' || code === 'invalid_request' || code === 'network' ? code : 'saveError');
    } finally {
      setSaving(false);
    }
  };

  const changeAvatar = async (avatarIndex: number, backgroundIndex: number) => {
    signIn(await updateProfile({ avatar_index: avatarIndex, background_index: backgroundIndex }));
  };

  return (
    <section className={styles.profile} aria-label={PROFILE_TEXTS.title}>
      <div className={styles.avatarGroup}>
        <div className={styles.avatar} aria-hidden="true">
          <Avatar index={user.avatarIndex} backgroundIndex={user.backgroundIndex} />
        </div>
        <button
          type="button"
          className={styles.change}
          aria-expanded={choosingAvatar}
          aria-label={PROFILE_TEXTS.chooseAvatar}
          aria-haspopup="dialog"
          disabled={saving || updatingConsent}
          onClick={() => setChoosingAvatar(true)}
        >
          {PROFILE_TEXTS.changeAvatar}
        </button>
        {choosingAvatar && (
          <AvatarPicker
            avatarIndex={user.avatarIndex}
            backgroundIndex={user.backgroundIndex}
            onClose={() => setChoosingAvatar(false)}
            onSave={changeAvatar}
          />
        )}
      </div>

      <div className={styles.card}>
        <motion.div
          className={`${styles.setting} ${styles.nameSetting}`}
          initial={false}
          animate={{ height: nameContentSize?.height ?? 'auto' }}
          transition={nameTransition}
        >
          <div ref={nameContentRef}>
            {editing ? (
              <motion.form
                className={styles.editForm}
                onSubmit={handleSave}
                noValidate
                initial={reducedMotion ? false : { opacity: 0.65 }}
                animate={{ opacity: 1 }}
                transition={nameTransition}
              >
                <label className={styles.label} htmlFor="profile-name">
                  <ProfileIcon name="name" />
                  {PROFILE_TEXTS.name}
                </label>
                <input
                  id="profile-name"
                  className={styles.input}
                  aria-invalid={!!error}
                  autoComplete="nickname"
                  readOnly={saving}
                  autoFocus
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby={error ? 'profile-name-error' : undefined}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError('input');
                  }}
                  onKeyDown={(e) => e.key === 'Escape' && !saving && setEditing(false)}
                />
                <div className={styles.editActions}>
                  <button type="submit" className={styles.save} disabled={saving}>{PROFILE_TEXTS.save}</button>
                  <button type="button" className={styles.cancel} onClick={() => setEditing(false)} disabled={saving}>{PROFILE_TEXTS.cancel}</button>
                </div>
                <AnimatePresence initial={false}>
                  {error && (
                    <motion.p
                      id="profile-name-error"
                      className={styles.error}
                      role="status"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.24, ease: EASE }}
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.form>
            ) : (
              <button type="button" className={`${styles.row} ${styles.action}`} onClick={startEdit} disabled={updatingConsent}>
                <span className={styles.label}><ProfileIcon name="name" />{PROFILE_TEXTS.name}</span>
                <span className={styles.value}>{user.username}</span>
              </button>
            )}
          </div>
        </motion.div>

        <div className={styles.setting}>
          <div className={styles.row}>
            <span className={styles.label}><ProfileIcon name="email" />{PROFILE_TEXTS.email}</span>
            <span className={styles.value}>{user.email}</span>
          </div>
        </div>
        <div className={styles.setting}>
          <Link className={`${styles.row} ${styles.action}`} to="?auth=forgot">
            <span className={styles.label}><ProfileIcon name="resetPassword" />{PROFILE_TEXTS.resetPassword}</span>
          </Link>
        </div>
        <div className={styles.setting}>
          <button type="button" className={styles.row} disabled title={PROFILE_TEXTS.savedUnavailable}>
            <span className={styles.label}><ProfileIcon name="saved" />{PROFILE_TEXTS.saved}</span>
          </button>
        </div>
        <div className={styles.setting}>
          <button
            type="button"
            id="ai-analysis"
            className={`${styles.row} ${styles.action} ${styles.aiSwitch}`}
            role="switch"
            aria-checked={user.aiConsent}
            aria-busy={updatingConsent}
            disabled={updatingConsent || editing || leaving}
            aria-describedby="ai-details"
            autoFocus={hash === '#ai-analysis'}
            onClick={toggleConsent}
          >
            <span className={styles.label}><ProfileIcon name="ai" />{PROFILE_TEXTS.aiConsent}</span>
            <span className={styles.track} aria-hidden="true">
              <ProfileIcon name="ai" />
              <span className={styles.thumb} />
            </span>
          </button>
          <p id="ai-details" className={styles.aiDetails}>{PROFILE_TEXTS.aiDetails}</p>
          {consentError && <p className={styles.error} role="alert">{PROFILE_TEXTS[consentError]}</p>}
          {hash === '#ai-analysis' && Number.isSafeInteger(state?.testId) && (
            <button type="button" className={styles.backToResult} disabled={updatingConsent} onClick={() => navigate(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2" />
              </svg>
              {PROFILE_TEXTS.backToResult}
            </button>
          )}
        </div>
      </div>

      <button type="button" className={styles.signOut} onClick={handleSignOut} disabled={leaving || saving || updatingConsent}>
        {PROFILE_TEXTS.exit}
      </button>
    </section>
  );
}
