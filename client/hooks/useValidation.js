import { useState, useCallback } from "react";
import {
  validateQuestion,
  isQuestionValid,
  validateQuizTitle,
  validateQuizDescription,
} from "../utils/validators";

export function useValidation() {
  const [questionErrors, setQuestionErrors] = useState({});
  const [metaErrors, setMetaErrors] = useState({});

  const validateQuestionField = useCallback((question) => {
    const errors = validateQuestion(question);
    setQuestionErrors(errors);
    return errors;
  }, []);

  const validateMetaField = useCallback((field, value) => {
    let error = null;

    if (field === "title") error = validateQuizTitle(value);
    if (field === "description") error = validateQuizDescription(value);

    setMetaErrors((prev) => ({ ...prev, [field]: error }));
    return error;
  }, []);

  const validateMeta = useCallback((meta) => {
    const errors = {
      title: validateQuizTitle(meta.title),
      description: validateQuizDescription(meta.description),
    };
    setMetaErrors(errors);
    return errors;
  }, []);

  const isMetaValid = useCallback(
    (meta) => {
      const errors = validateMeta(meta);
      return Object.values(errors).every((e) => e === null);
    },
    [validateMeta]
  );

  const clearQuestionErrors = useCallback(() => setQuestionErrors({}), []);

  const clearMetaErrors = useCallback(() => setMetaErrors({}), []);

  const clearAll = useCallback(() => {
    setQuestionErrors({});
    setMetaErrors({});
  }, []);

  return {
    questionErrors,
    metaErrors,
    validateQuestionField,
    validateMetaField,
    validateMeta,
    isQuestionValid: (question) => isQuestionValid(question),
    isMetaValid,
    clearQuestionErrors,
    clearMetaErrors,
    clearAll,
  };
}