import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { updateProfile } from '../../api/authService/auth';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useMessages } from '../../i18n';

import Avatar from '../../components/Avatar/Avatar';
import AiConsent from './parts/AiConsent';
import AvatarPicker from './parts/AvatarPicker';
import NameEditor, { type NameStatus } from './parts/NameEditor';
import ProfileIcon from './parts/ProfileIcon';

import styles from './Profile.module.css';

export default function Profile() {
  const { PROFILE_TEXTS, SEO } = useMessages();
  const { user, signIn, signOut, access, refreshAccess } = useAuth();
  const navigate = useNavigate();
  const [isUpdatingConsent, setUpdatingConsent] = useState(false);
  const [isLeaving, setLeaving] = useState(false);
  const [nameStatus, setNameStatus] = useState<NameStatus>('idle');
  const [isChoosingAvatar, setChoosingAvatar] = useState(false);

  const isSaving = nameStatus === 'saving';
  usePageMeta(SEO.profile);

  if (!user) return null;

  const handleSignOut = async () => {
    setLeaving(true);
    await signOut();
    navigate('/', { replace: true });
  };

  const handleAvatarChange = async (avatarIndex: number, backgroundIndex: number) => {
    signIn(await updateProfile({ avatar_index: avatarIndex, background_index: backgroundIndex }));
  };

  return (
    <section className={styles.profile}
      aria-label={PROFILE_TEXTS.title}
    >
      <div className={styles.avatarGroup}>
        <div className={styles.avatar}
          aria-hidden="true"
        >
          <Avatar
            index={user.avatarIndex}
            backgroundIndex={user.backgroundIndex}
            isSubscribed={access?.subscribed}
          />
        </div>
        <button className={styles.change}
          type="button"
          aria-expanded={isChoosingAvatar}
          aria-label={PROFILE_TEXTS.chooseAvatar}
          aria-haspopup="dialog"
          disabled={isSaving || isUpdatingConsent}
          onClick={() => setChoosingAvatar(true)}
        >
          {PROFILE_TEXTS.changeAvatar}
        </button>
        {access === null && (
          <button className={styles.retrySubscription}
            type="button"
            onClick={() => void refreshAccess().catch(() => {})}
          >
            {PROFILE_TEXTS.retrySubscription}
          </button>
        )}
        {isChoosingAvatar && (
          <AvatarPicker
            avatarIndex={user.avatarIndex}
            backgroundIndex={user.backgroundIndex}
            onClose={() => setChoosingAvatar(false)}
            onSave={handleAvatarChange}
          />
        )}
      </div>

      <div className={styles.card}>
        <NameEditor
          status={nameStatus}
          disabled={isUpdatingConsent}
          onStatusChange={setNameStatus}
        />

        <div className={styles.setting}>
          <div className={styles.row}>
            <span className={styles.label}>
              <ProfileIcon name="email" />
              {PROFILE_TEXTS.email}
            </span>
            <span className={styles.value}>{user.email}</span>
          </div>
        </div>
        <div className={styles.setting}>
          <Link className={`${styles.row} ${styles.action}`}
            to="?auth=forgot"
          >
            <span className={styles.label}>
              <ProfileIcon name="resetPassword" />
              {PROFILE_TEXTS.resetPassword}
            </span>
          </Link>
        </div>
        <div className={styles.setting}>
          <button className={styles.row}
            type="button"
            disabled
            title={PROFILE_TEXTS.savedUnavailable}
          >
            <span className={styles.label}>
              <ProfileIcon name="saved" />
              {PROFILE_TEXTS.saved}
            </span>
          </button>
        </div>
        <AiConsent
          enabled={user.aiConsent}
          disabled={nameStatus !== 'idle' || isLeaving}
          isUpdating={isUpdatingConsent}
          onUpdatingChange={setUpdatingConsent}
        />
      </div>

      <button className={styles.signOut}
        type="button"
        onClick={handleSignOut}
        disabled={isLeaving || isSaving || isUpdatingConsent}
      >
        {PROFILE_TEXTS.exit}
      </button>
    </section>
  );
}
