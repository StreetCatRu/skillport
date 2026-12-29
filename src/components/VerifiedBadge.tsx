import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useI18n } from '../lib/i18n';

interface VerifiedBadgeProps {
  verified?: boolean;
  className?: string;
}

/**
 * Бейдж статуса проверки источника. По умолчанию расширение считается
 * непроверенным, пока в каталоге явно не отмечено обратное.
 */
export function VerifiedBadge({ verified = false, className }: VerifiedBadgeProps) {
  const { t } = useI18n();
  if (verified) {
    return (
      <span
        className={`badge badge--verified${className ? ` ${className}` : ''}`}
        title={t('badge.verifiedTitle')}
      >
        <ShieldCheck size={11} strokeWidth={2.3} aria-hidden="true" />
        {t('badge.verified')}
      </span>
    );
  }
  return (
    <span
      className={`badge badge--unverified${className ? ` ${className}` : ''}`}
      title={t('badge.unverifiedTitle')}
    >
      <ShieldAlert size={11} strokeWidth={2.3} aria-hidden="true" />
      {t('badge.unverified')}
    </span>
  );
}
