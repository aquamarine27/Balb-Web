import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { getErrorCode, updateProfile } from '../../../api/authService/auth';
import { EASE } from '../../../constants';
import { useAuth } from '../../../hooks/useAuth';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useSize } from '../../../hooks/useSize';
import { useMessages } from '../../../i18n';
import { validateUsername } from '../../../utils/validateUsername';

import ProfileIcon from './ProfileIcon';

import styles from '../Profile.module.css';

export type NameStatus = 'idle' | 'editing' | 'saving';

interface Props {
  status: NameStatus;
  disabled: boolean;
  onStatusChange: (status: NameStatus) => void;
}

export default function NameEditor({ status, disabled, onStatusChange }: Props) {
  const { PROFILE_ERRORS, PROFILE_TEXTS } = useMessages();
  const { user, signIn, access } = useAuth();
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<'input' | 'submit' | keyof typeof PROFILE_ERRORS | 'saveError'>();
  const [nameContentRef, nameContentSize] = useSize<HTMLDivElement>();
  const shouldReduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const isEditing = status !== 'idle';
  const isSaving = status === 'saving';
  const error =
    nameError === 'input' || nameError === 'submit'
      ? validateUsername(name, nameError)
      : nameError === 'saveError'
        ? PROFILE_TEXTS.saveError
        : nameError && PROFILE_ERRORS[nameError];
  const nameTransition = { duration: shouldReduceMotion ? 0 : 0.45, ease: EASE };

  if (!user) return null;

  const handleStartEdit = () => {
    setName(user.username);
    setNameError(undefined);
    onStatusChange('editing');
  };

  const handleNameChange = (value: string) => {
    setName(value);
    setNameError('input');
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    const next = name.trim();
    if (validateUsername(next)) return setNameError('submit');
    if (next === user.username) return onStatusChange('idle');

    onStatusChange('saving');
    try {
      signIn(await updateProfile({ username: next }));
      onStatusChange('idle');
    } catch (err) {
      const code = getErrorCode(err);
      setNameError(code === 'username_taken' || code === 'invalid_request' || code === 'network' ? code : 'saveError');
      onStatusChange('editing');
    }
  };

  return (
    <motion.div className={`${styles.setting} ${styles.nameSetting}`}
      initial={false}
      animate={{ height: nameContentSize?.height ?? 'auto' }}
      transition={nameTransition}
    >
      <div ref={nameContentRef}>
        {isEditing ? (
          <motion.form className={styles.editForm}
            onSubmit={handleSave}
            noValidate
            initial={shouldReduceMotion ? false : { opacity: 0.65 }}
            animate={{ opacity: 1 }}
            transition={nameTransition}
          >
            <label className={styles.label}
              htmlFor="profile-name"
            >
              <ProfileIcon name="name" />
              {PROFILE_TEXTS.name}
            </label>
            <input className={styles.input}
              id="profile-name"
              aria-invalid={!!error}
              autoComplete="nickname"
              readOnly={isSaving}
              autoFocus
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={error ? 'profile-name-error' : undefined}
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              onKeyDown={(event) => event.key === 'Escape' && !isSaving && onStatusChange('idle')}
            />
            <div className={styles.editActions}>
              <button className={styles.save}
                type="submit"
                disabled={isSaving}
              >
                {PROFILE_TEXTS.save}
              </button>
              <button className={styles.cancel}
                type="button"
                onClick={() => onStatusChange('idle')}
                disabled={isSaving}
              >
                {PROFILE_TEXTS.cancel}
              </button>
            </div>
            <AnimatePresence initial={false}>
              {error && (
                <motion.p className={styles.error}
                  id="profile-name-error"
                  role="status"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: EASE }}
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        ) : (
          <button className={`${styles.row} ${styles.action}`}
            type="button"
            onClick={handleStartEdit}
            disabled={disabled}
          >
            <span className={styles.label}>
              <ProfileIcon name="name" />
              {PROFILE_TEXTS.name}
            </span>
            <span className={styles.identity}>
              <span className={styles.value}>{user.username}</span>
              {access?.subscribed && (
                <span className={styles.premium}>
                  <ProfileIcon name="crown" />
                  {PROFILE_TEXTS.subscribed}
                </span>
              )}
            </span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
