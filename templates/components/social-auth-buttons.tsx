import * as React from 'react';
import { cn } from '@/shared/lib/cn';
import { TactileButton } from './tactile-button';

export type OAuthProvider = 'google' | 'apple' | 'facebook' | 'github';

export interface SocialAuthButtonsProps {
  readonly providers?: readonly OAuthProvider[];
  readonly activeProvider?: OAuthProvider | null;
  readonly onSelectProvider: (provider: OAuthProvider) => void;
  readonly className?: string;
}

const PROVIDER_LABELS: Record<OAuthProvider, string> = {
  google: 'Continue with Google',
  apple: 'Continue with Apple',
  facebook: 'Continue with Facebook',
  github: 'Continue with GitHub',
};

function ProviderMark({ provider }: { readonly provider: OAuthProvider }) {
  if (provider === 'apple') {
    return (
      <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M16.36 12.76c0-2.06 1.68-3.05 1.76-3.1-0.96-1.4-2.45-1.6-2.98-1.62-1.26-0.13-2.48 0.75-3.12 0.75-0.65 0-1.64-0.73-2.7-0.71-1.38 0.02-2.66 0.81-3.37 2.05-1.44 2.5-0.37 6.2 1.03 8.23 0.69 1 1.5 2.11 2.57 2.07 1.04-0.04 1.43-0.67 2.68-0.67 1.25 0 1.6 0.67 2.69 0.65 1.12-0.02 1.82-1.01 2.5-2.01 0.8-1.16 1.12-2.29 1.14-2.35-0.03-0.01-2.2-0.84-2.2-3.29zM14.32 6.68c0.57-0.7 0.96-1.67 0.85-2.64-0.82 0.03-1.82 0.55-2.41 1.24-0.52 0.61-0.98 1.6-0.86 2.54 0.92 0.07 1.85-0.46 2.42-1.14z" />
      </svg>
    );
  }
  if (provider === 'google') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.18 3.54-8.87z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.09A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.3 14.3A7.22 7.22 0 0 1 4.92 12c0-.8.14-1.57.38-2.3V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4.01-3.09z" />
        <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4.01 3.09C6.24 6.86 8.88 4.75 12 4.75z" />
      </svg>
    );
  }
  return (
    <span
      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px] font-semibold uppercase"
      aria-hidden="true"
    >
      {provider.slice(0, 1)}
    </span>
  );
}

export function SocialAuthButtons({
  providers = ['google', 'apple'],
  activeProvider = null,
  onSelectProvider,
  className,
}: SocialAuthButtonsProps) {
  return (
    <div className={cn('space-y-2.5', className)}>
      {providers.map((provider) => (
        <TactileButton
          key={provider}
          variant="secondary"
          className="w-full justify-center"
          isLoading={activeProvider === provider}
          disabled={activeProvider !== null && activeProvider !== provider}
          onClick={() => onSelectProvider(provider)}
        >
          <ProviderMark provider={provider} />
          <span>{PROVIDER_LABELS[provider]}</span>
        </TactileButton>
      ))}
    </div>
  );
}
