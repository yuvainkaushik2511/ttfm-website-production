"use client";

import { useCallback, useState } from "react";
import { applicationSteps, type ApplicationStepDef } from "@/data/creators";

export type FormValues = Record<string, string>;

interface UseMultiStepFormResult {
  step: number;
  direction: 1 | -1;
  values: FormValues;
  currentStepDef: ApplicationStepDef;
  isLastStep: boolean;
  isFirstStep: boolean;
  isSubmitting: boolean;
  error: string | null;
  setField: (name: string, value: string) => void;
  next: () => void;
  back: () => void;
  submitted: boolean;
  submit: () => Promise<void>;
}

export function useMultiStepForm(): UseMultiStepFormResult {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [values, setValues] = useState<FormValues>({});
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentStepDef = applicationSteps[step];
  const isLastStep = step === applicationSteps.length - 1;
  const isFirstStep = step === 0;

  const setField = useCallback((name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setError(null);
  }, []);

  const validateCurrent = useCallback(() => {
    const def = applicationSteps[step];
    const value = values[def.fieldName]?.trim();
    if (!value) {
      setError("This field is required.");
      return false;
    }
    if (def.fieldName === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return false;
    }
    return true;
  }, [step, values]);

  const next = useCallback(() => {
    if (!validateCurrent()) return;
    setDirection(1);
    setStep((s) => Math.min(s + 1, applicationSteps.length - 1));
  }, [validateCurrent]);

  const back = useCallback(() => {
    if (isSubmitting) return;
    setDirection(-1);
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }, [isSubmitting]);

  const submit = useCallback(async () => {
    if (!validateCurrent() || isSubmitting) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/creator-applications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(result?.error ?? "We could not submit your application. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("We could not submit your application. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, validateCurrent, values]);

  return {
    step,
    direction,
    values,
    currentStepDef,
    isLastStep,
    isFirstStep,
    isSubmitting,
    error,
    setField,
    next,
    back,
    submitted,
    submit,
  };
}
