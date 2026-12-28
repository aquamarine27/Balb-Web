import { useMessages } from '../../i18n';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

import { getErrorCode } from '../../api/authService/auth';
import { refreshSession } from '../../api/authService/session';
import { getReviewAccess, getSavedReview, getTestReview, safeImageUrl } from '../../api/testService/tests';
import { EASE } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import type { TestRunResult } from '../../hooks/useTestRun';
import type { ApiReviewAccess, ApiTestReview } from '../../types';
import styles from './TestResult.module.css';

interface Props {
  result: TestRunResult;
  currentVersion: number;
  schemaVersion?: number;
  saving: boolean;
  failed: boolean;
  onLogin: () => void;
  onSave: () => void;
  onRestart: () => void;
}

const dateFormat = (language: string) => new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { day: 'numeric', month: 'short' });

function Score({ title, value, index }: { title: string; value: number; index?: number }) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(reduced ? value : 0);
  const number = useTransform(progress, (score) => Math.round(score));
  const fraction = useTransform(progress, (score) => score / 100);
  const offset = useTransform(progress, (score) => `${score - 100}%`);

  useEffect(() => {
    if (reduced) {
      progress.set(value);
      return;
    }
    const animation = animate(progress, value, {
      duration: index === undefined ? 1.95 : 1.55,
      delay: index === undefined ? 0.12 : 0.26 + Math.min(index, 8) * 0.065,
      ease: [0.37, 0, 0.24, 1],
    });
    return () => animation.stop();
  }, [index, progress, reduced, value]);

  if (index === undefined)
    return (
      <div className={styles.outcome}>
        <div className={styles.gauge}>
          <svg
            viewBox="0 0 200 106"
            aria-hidden="true"
          >
            <path
              d="M8 100a92 92 0 0 1 184 0"
            />
            <motion.path
              d="M8 100a92 92 0 0 1 184 0"
              style={{ pathLength: fraction }}
            />
          </svg>
          <motion.span>{number}</motion.span>
        </div>
        {title}
      </div>
    );

  return (
    <li className={styles.scale}>
      <span>{title}</span>
      <motion.span>{number}</motion.span>
      <span className={styles.track}>
        <motion.span className={styles.bar}
          style={{ x: offset }}
        />
      </span>
    </li>
  );
}

function ReviewLoader({ generating }: { generating: boolean }) {
  const { TEST_TEXTS } = useMessages();
  return (
    <div className={styles.loader}
      role="status"
    >
      <span className={styles.pulse}
        aria-hidden="true"
      >
        <i /><i /><i /><i /><i />
      </span>
      {generating && TEST_TEXTS.generating}
    </div>
  );
}

function ConsentPrompt({ testId }: { testId: number }) {
  const { TEST_TEXTS } = useMessages();
  return (
    <Link className={`${styles.locked} ${styles.consent}`}
      to="/profile#ai-analysis"
      state={{ testId }}
    >
      <span className={styles.report}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 48 56"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.5"
        >
          <path
            d="M10 15h13M10 36h5m5 0h5m5 0h6M10 44h12"
          />
          <path
            d="M12 28v-4m7 4v-8m7 8v-5m7 5V13"
            strokeWidth="4"
          />
        </svg>
        <span className={styles.lock} />
      </span>
      <span className={styles.consentText}>
        <strong>{TEST_TEXTS.aiOff}</strong>
        {TEST_TEXTS.aiHint}
      </span>
      <span className={styles.unlock}>
        {TEST_TEXTS.aiSettings}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M4 12h16m-7-7 7 7-7 7"
          />
        </svg>
      </span>
    </Link>
  );
}

function Analysis({ attemptId, testId, locale }: { attemptId: number; testId: number; locale: string }) {
  const { TEST_TEXTS, LOAD_ERROR, language, t } = useMessages();
  const { user } = useAuth();
  const enabled = user?.aiConsent === true;
  const [review, setReview] = useState<ApiTestReview>();
  const [access, setAccess] = useState<ApiReviewAccess>();
  const [checking, setChecking] = useState(true);
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<keyof typeof TEST_TEXTS | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.allSettled([enabled ? getReviewAccess(signal) : undefined, getSavedReview(attemptId, signal)]).then(([profile, saved]) => {
      if (signal.aborted) return;
      if (profile.status === 'fulfilled' && saved.status === 'fulfilled') setAccess(profile.value);
      else setError('unavailable');
      if (saved.status === 'fulfilled') setReview(saved.value);
      setChecking(false);
    });
    return () => controller.abort();
  }, [attemptId, checkAttempt, enabled]);

  const retryCheck = () => {
    setChecking(true);
    setError(null);
    setCheckAttempt((count) => count + 1);
  };

  const generate = async () => {
    if (!enabled || pending) return;
    setPending(true);
    setError(null);
    try {
      setReview(await getTestReview(attemptId));
    } catch (err) {
      const code = getErrorCode(err);
      if (code === 'ai_consent_required') {
        const session = await refreshSession().catch(() => null);
        setError(session?.user.ai_consent ? 'unavailable' : 'aiOff');
      } else if (code === 'monthly_limit') setError('monthlyLimit');
      else if (code === 'review_disabled') setError('reviewDisabled');
      else if (code === 'generation_in_progress') setError('busy');
      else if (code === 'subscription_required') setError('reviewSubscription');
      else if (code === 'generation_limit') setError('reviewQuota');
      else if (code === 'version_conflict' || code === 'missing_attempt') setError('outdatedReview');
      else setError('unavailable');
    } finally {
      setPending(false);
    }
  };

  if (checking || pending) return <ReviewLoader
    generating={pending}
  />;
  if (!review && (!enabled || error === 'aiOff')) return <ConsentPrompt
    testId={testId}
  />;

  const allowance = access?.free_monthly?.features.reviews;
  const free = access && !access.subscribed;
  const reserved = free && allowance?.remaining === 0 && allowance.reserved > 0;
  const monthlyLimit = error === 'monthlyLimit' || (free && allowance?.remaining === 0 && !reserved);
  if (!review && monthlyLimit)
    return (
      <p className={styles.prompt}>
        {TEST_TEXTS.monthlyLimit}
        {access?.free_monthly && <> {TEST_TEXTS.resets} {dateFormat(language).format(new Date(access.free_monthly.resets_at))}</>}
      </p>
    );
  if (!review)
    return (
      <div className={styles.prompt}>
        {error || reserved ? <p>{TEST_TEXTS[error ?? 'busy']}</p> : allowance && free && (
          <p className={styles.allowance}>
            {t('TEST_TEXTS.reviewsLeft', { remaining: allowance.remaining, limit: allowance.limit })}
          </p>
        )}
        {error !== 'outdatedReview' && error !== 'reviewSubscription' && error !== 'reviewDisabled' && (
          <button className={styles.action}
            type="button"
            data-comic={!error && !reserved || undefined}
            onClick={!access || reserved || error === 'busy' ? retryCheck : generate}
          >
            {!error && !reserved && (
              <svg className={styles.ink}
                viewBox="0 0 200 50"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  pathLength="1"
                  d="M24 3 Q95 0 175 2 C205 2 206 47 176 48 Q97 50 24 47 C-5 47 -7 5 26 3 L45 2"
                />
                <path
                  pathLength="1"
                  d="M24 2 Q103 4 175 1.5 C206 1 204 46 177 47 Q94 48 23 48 C-6 47 -5 3 26 2 L40 2.5"
                />
                <path
                  pathLength="1"
                  d="M23 3 Q109 0 176 3 C204 4 206 46 176 47 Q86 50 23 46 C-5 46 -6 4 26 3 L43 2"
                />
              </svg>
            )}
            <svg className={styles.glint}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 0 13Q9 12 10 3M19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0"
              />
            </svg>
            {error || reserved ? LOAD_ERROR.action : TEST_TEXTS.generate}
          </button>
        )}
      </div>
    );

  const paragraphs = review.analysis?.map((paragraph) => paragraph.text?.trim()).filter(Boolean);
  return (
    <div className={styles.review}
      lang={review.locale ?? locale}
    >
      {paragraphs?.length
        ? paragraphs.map((text, index) => <p
          key={index}
        >{text}</p>)
        : <p>{review.summary}</p>}
    </div>
  );
}

export default function TestResult({ result, currentVersion, schemaVersion, saving, failed, onLogin, onSave, onRestart }: Props) {
  const { TEST_TEXTS, language } = useMessages();
  const { saved, scores, result: main } = result;
  const image = safeImageUrl(main?.image_url);
  const canReview = result.review_enabled !== false;
  const legacyOverall = !main && result.show_scales === undefined && scores.find((score) => score.key === 'overall');
  const scales = result.show_scales === false ? [] : scores.filter((score) => score !== legacyOverall);
  const { user } = useAuth();
  const reduced = useReducedMotion();
  if (saved && saved.owner !== user?.id)
    return (
      <div className={styles.result}>
        <p>{TEST_TEXTS.otherAccount}</p>
        <Link
          to="/"
        >{TEST_TEXTS.resultExit}</Link>
      </div>
    );
  return (
    <section className={styles.result}>
      <motion.div className={styles.content}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE }}
      >
        <h1>{result.test_title}</h1>
        <time
          dateTime={result.completed_at}
        >{dateFormat(language).format(new Date(result.completed_at))}</time>
        {image && <img className={styles.resultImage}
          src={image}
          alt=""
        />}
        {main && main.type !== 'numeric' && <p className={styles.verdict}>{main.title}</p>}
        {main?.type === 'numeric' && (
          // V2 also returns differences of means. The API does not expose a range for the main score.
          schemaVersion === 2 || main.score < 0 || main.score > 100 ? (
            <div className={styles.outcome}>
              <p className={styles.numeric}>{main.score.toLocaleString(language, { maximumFractionDigits: 2 })}</p>
              {main.title}
            </div>
          ) : <Score
            title={main.title}
            value={main.score}
          />
        )}
        {main?.description && <p className={styles.description}>{main.description}</p>}
        {legacyOverall && <Score
          title={legacyOverall.title}
          value={legacyOverall.normalized_score}
        />}
        {scales.length > 0 && (
          <ul className={styles.scales}>
            {scales.map((score, i) => (
              <Score
                key={score.key}
                title={score.title}
                value={score.normalized_score}
                index={i}
              />
            ))}
          </ul>
        )}

        {result.education?.map((card) => card.placement === 'after_result' && card.text?.trim() && (
          <section className={styles.education}
            key={card.key}
          >
            <h2>{card.title?.trim() || TEST_TEXTS.cardTitle}</h2>
            <p>{card.text}</p>
          </section>
        ))}

        {canReview && <h2>{TEST_TEXTS.analysis}</h2>}
        {!canReview && saved && currentVersion !== result.test_version && <p>{TEST_TEXTS.outdatedReview}</p>}
        {(canReview || !saved) && <div className={styles.analysis}
          aria-live="polite"
        >
          {!user ? (
            <button className={styles.locked}
              type="button"
              onClick={onLogin}
            >
              <span className={styles.halo}
                aria-hidden="true"
              >
                <span className={styles.lock} />
              </span>
              <span>{canReview ? TEST_TEXTS.unlock : TEST_TEXTS.savePrompt}</span>
              <span className={styles.unlock}>
                {canReview ? TEST_TEXTS.unlockAction : TEST_TEXTS.login}
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12h16m-7-7 7 7-7 7"
                  />
                </svg>
              </span>
            </button>
          ) : saved ? (
            <Analysis
              key={`${saved.attemptId}-${user.aiConsent}`}
              attemptId={saved.attemptId}
              testId={result.test_id}
              locale={result.locale}
            />
          ) : (
            <>
              {failed && <p>{TEST_TEXTS.saveError}</p>}
              <button className={styles.action}
                type="button"
                onClick={onSave}
                disabled={saving}
              >
                {saving ? TEST_TEXTS.saving : TEST_TEXTS.save}
              </button>
            </>
          )}
        </div>}
      </motion.div>
      <div className={styles.actions}>
        <Link className={styles.exit}
          to="/"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M20 12H4m7-7-7 7 7 7"
            />
          </svg>
          {TEST_TEXTS.resultExit}
        </Link>
        <button className={styles.action}
          type="button"
          onClick={onRestart}
          disabled={saving}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M3.5 10a8.5 8.5 0 1 1 1.8 7M3.5 4v6h6"
            />
          </svg>
          {TEST_TEXTS.again}
        </button>
      </div>
    </section>
  );
}
