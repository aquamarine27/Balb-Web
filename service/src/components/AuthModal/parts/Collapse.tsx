import { useContext, useState, type ReactNode } from 'react';
import { PresenceContext, motion, useIsPresent } from 'motion/react';

import { MODAL_EASE } from '../../../constants';
import styles from '../AuthModal.module.css';

export default function Collapse({ children, inner = styles.collapseInner }: { children: ReactNode; inner?: string }) {
  const shownWithoutAnimation = useContext(PresenceContext)?.initial === false;
  const [animating, setAnimating] = useState(!shownWithoutAnimation);

  return (
    <motion.div
      inert={!useIsPresent()}
      style={{ overflow: animating ? 'hidden' : 'visible' }}
      onAnimationStart={() => setAnimating(true)}
      onAnimationComplete={() => setAnimating(false)}
      initial={{ height: 0, opacity: 0 }}
      animate={{
        height: 'auto',
        opacity: 1,
        transition: { height: { duration: 0.7, ease: MODAL_EASE }, opacity: { duration: 0.5, ease: MODAL_EASE, delay: 0.15 } },
      }}
      exit={{
        height: 0,
        opacity: 0,
        transition: { opacity: { duration: 0.35, ease: MODAL_EASE }, height: { duration: 0.6, ease: MODAL_EASE, delay: 0.1 } },
      }}
    >
      <div className={inner}>{children}</div>
    </motion.div>
  );
}
