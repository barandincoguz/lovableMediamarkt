"use client";

import {
  ErrorBoundary as REB,
  type FallbackProps as REBFallbackProps,
} from "react-error-boundary";
import {
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";

import { logError } from "@/lib/log-error";

const MAX_RETRIES = 2;

export type ErrorFallbackProps = REBFallbackProps & {
  retryCount: number;
  hasExhaustedRetries: boolean;
};

type Props = {
  FallbackComponent: ComponentType<ErrorFallbackProps>;
  children: ReactNode;
  resetKeys?: unknown[];
  context?: string;
};

export function ErrorBoundary({
  FallbackComponent,
  children,
  resetKeys,
  context,
}: Props) {
  const retryCountRef = useRef(0);
  const [, forceTick] = useState(0);

  const handleError = useCallback(
    (error: unknown, info: ErrorInfo) => {
      logError(error, {
        context,
        componentStack: info.componentStack ?? undefined,
      });
    },
    [context],
  );

  const handleReset = useCallback(() => {
    retryCountRef.current += 1;
    forceTick((t) => t + 1);
  }, []);

  const Wrapped = useCallback(
    (props: REBFallbackProps) => (
      <FallbackComponent
        {...props}
        retryCount={retryCountRef.current}
        hasExhaustedRetries={retryCountRef.current >= MAX_RETRIES}
      />
    ),
    [FallbackComponent],
  );

  return (
    <REB
      FallbackComponent={Wrapped}
      onError={handleError}
      onReset={handleReset}
      resetKeys={resetKeys}
    >
      {children}
    </REB>
  );
}
