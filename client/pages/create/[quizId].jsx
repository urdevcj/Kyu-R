import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import QuizMetaForm from "../../components/editor/QuizMetaForm";
import QuestionList from "../../components/editor/QuestionList";
import QuestionEditor from "../../components/editor/QuestionEditor";
import EditorToolbar from "../../components/editor/EditorToolbar";
import PublishControls from "../../components/editor/PublishControls";
import Spinner from "../../components/ui/Spinner";
import Button from "../../components/ui/Button";
import { getQuizById, createQuiz, updateQuiz, publishQuiz, unpublishQuiz } from "../../services/quiz.service";
import { getQuestionsByQuiz, createQuestion, updateQuestion, deleteQuestion, reorderQuestions } from "../../services/question.service";
import { getActiveSubjects } from "../../services/subject.service";
import { getAllLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";
import { useSocket } from "../../hooks/useSocket";
import { QUIZ_CONSTRAINTS } from "../../utils/constants";

const NEW_QUIZ_SLUG = "new";
const EMPTY_META = {
  title: "",
  description: "",
  subjectId: "",
  difficulty: "",
  languageIds: [],
};

function makeLocalId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `draft-${crypto.randomUUID()}`;
  }
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function makeEmptyQuestion(difficulty, position) {
  return {
    id: makeLocalId(),
    text: "",
    explanation: "",
    difficulty: difficulty || "medium",
    position,
    answerChoices: [
      { id: makeLocalId(), text: "", isCorrect: false, position: 1 },
      { id: makeLocalId(), text: "", isCorrect: false, position: 2 },
    ],
  };
}

function getQuizMeta(quiz) {
  return {
    title: quiz?.title ?? "",
    description: quiz?.description ?? "",
    subjectId: String(quiz?.subject_id ?? quiz?.subjectId ?? ""),
    difficulty: typeof quiz?.difficulty === "string" ? quiz.difficulty.toLowerCase() : quiz?.difficulty ?? "",
    languageIds: (quiz?.quiz_languages ?? quiz?.languages ?? [])
      .map((item) => Number(item?.language_id ?? item?.id ?? item))
      .filter(Number.isFinite),
  };
}

function validateQuestion(question, defaultDifficulty) {
  const errors = {};
  if ((question.text ?? "").trim().length < 5) errors.text = "Question must be at least 5 characters.";
  if ((question.text ?? "").trim().length > 300) errors.text = "Question cannot exceed 300 characters.";
  const choices = Array.isArray(question.answerChoices) ? question.answerChoices : [];
  if (choices.length < QUIZ_CONSTRAINTS.MIN_ANSWER_CHOICES || choices.length > QUIZ_CONSTRAINTS.MAX_ANSWER_CHOICES) {
    errors.choices = `A question must have ${QUIZ_CONSTRAINTS.MIN_ANSWER_CHOICES} to ${QUIZ_CONSTRAINTS.MAX_ANSWER_CHOICES} answer choices.`;
  }
  if (choices.some((choice) => !choice?.text?.trim())) errors.choices = "Complete every answer choice."; 
  if (choices.filter((choice) => Boolean(choice?.isCorrect)).length !== 1) errors.correct = "Select exactly one correct answer."; 
  const normalized = choices.map((choice) => (choice?.text ?? "").trim().toLocaleLowerCase()).filter(Boolean);
  if (new Set(normalized).size !== normalized.length) errors.choices = "Answer choices must be unique.";
  if (!question.difficulty && !defaultDifficulty) errors.difficulty = "Select a question difficulty or set a quiz default.";
  return errors;
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message ?? error?.data?.message ?? error?.message ?? fallback;
}

export default function QuizEditorPage() {
  const router = useRouter();
  const rawQuizId = router.query.quizId;
  const quizId = Array.isArray(rawQuizId) ? rawQuizId[0] : rawQuizId;
  const isNewRoute = quizId === NEW_QUIZ_SLUG;
  const { toast } = useUiStore();
  const { subscribe } = useSocket();

  const [quiz, setQuiz] = useState(null);
  const isNew = isNewRoute && !quiz?.id;
  const [meta, setMeta] = useState(EMPTY_META);
  const [questions, setQuestions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [subjects, setSubjects] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [metaErrors, setMetaErrors] = useState({});
  const [questionErrors, setQuestionErrors] = useState({});
  const [dirtyQuestionIds, setDirtyQuestionIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [savingMeta, setSavingMeta] = useState(false);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [saveState, setSaveState] = useState("idle");
  const [publishError, setPublishError] = useState(null);
  const pendingRealtimeRefresh = useRef(false);

  const activeQuestion = selectedIndex >= 0 ? questions[selectedIndex] ?? null : null;
  const questionValidation = useMemo(() => {
    const map = {};
    for (const question of questions) {
      const errors = validateQuestion(question, meta.difficulty);
      if (Object.keys(errors).length) map[question.id] = { errors: Object.values(errors), warnings: [] };
    }
    return map;
  }, [questions, meta.difficulty]);
  const hasQuestionErrors = Object.keys(questionValidation).length > 0;
  const hasUnsavedQuestions = questions.some((question) => String(question.id).startsWith("draft-")) || dirtyQuestionIds.size > 0;
  const normalizeMetaForCompare = (value) => ({
    ...value,
    languageIds: [...(value?.languageIds ?? [])].map(Number).sort((a, b) => a - b),
  });
  const hasUnsavedMeta = Boolean(quiz) && JSON.stringify(normalizeMetaForCompare(meta)) !== JSON.stringify(normalizeMetaForCompare(getQuizMeta(quiz)));
  const hasUnsavedChanges = hasUnsavedMeta || hasUnsavedQuestions;
  const metaReady = Boolean(quiz?.id) && !hasUnsavedMeta && Object.keys(validateMeta(meta)).length === 0;
  const publishBlockers = [];
  if (!quiz?.id) publishBlockers.push("Create the quiz details first.");
  else if (!metaReady) publishBlockers.push("Save all required quiz details first.");
  if (questions.length === 0) publishBlockers.push("Add at least one question.");
  if (hasQuestionErrors) publishBlockers.push("Fix the validation issues in your questions.");
  if (hasUnsavedChanges) publishBlockers.push("Save all unsaved changes.");
  const publishDisabledReason = publishBlockers[0] ?? "";
  const canPublish = publishBlockers.length === 0;

  const loadPage = useCallback(async () => {
    if (!quizId) return;
    setLoading(true);
    try {
      const [subjectData, languageData] = await Promise.all([
        getActiveSubjects(),
        getAllLanguages(),
      ]);
      setSubjects(Array.isArray(subjectData) ? subjectData : []);
      setLanguages(Array.isArray(languageData) ? languageData : []);

      if (isNewRoute) {
        setQuiz(null);
        setMeta(EMPTY_META);
        setQuestions([]);
        setDirtyQuestionIds(new Set());
        setSelectedIndex(-1);
      } else {
        const [loadedQuiz, loadedQuestions] = await Promise.all([
          getQuizById(quizId),
          getQuestionsByQuiz(quizId),
        ]);
        setQuiz(loadedQuiz);
        setMeta(getQuizMeta(loadedQuiz));
        setQuestions(loadedQuestions);
        setDirtyQuestionIds(new Set());
        setSelectedIndex(loadedQuestions.length ? 0 : -1);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load the quiz editor."));
      if (!isNewRoute) router.replace("/create");
    } finally {
      setLoading(false);
    }
  }, [quizId, isNewRoute, router, toast]);

  useEffect(() => {
    if (!router.isReady || !quizId) return;
    loadPage();
  }, [router.isReady, quizId, loadPage]);

  useEffect(() => {
    if (!router.isReady || !quiz?.id) return undefined;
    let timer = null;
    const unsubscribe = subscribe("quizzes:changed", (event = {}) => {
      if (String(event.quizId) !== String(quiz.id)) return;
      if (hasUnsavedChanges || savingMeta || savingQuestion || publishLoading) {
        pendingRealtimeRefresh.current = true;
        return;
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(() => loadPage(), 180);
    });

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [
    router.isReady,
    quiz?.id,
    hasUnsavedChanges,
    savingMeta,
    savingQuestion,
    publishLoading,
    subscribe,
    loadPage,
  ]);

  useEffect(() => {
    if (
      !quiz?.id ||
      !pendingRealtimeRefresh.current ||
      hasUnsavedChanges ||
      savingMeta ||
      savingQuestion ||
      publishLoading
    ) return;

    pendingRealtimeRefresh.current = false;
    loadPage();
  }, [quiz?.id, hasUnsavedChanges, savingMeta, savingQuestion, publishLoading, loadPage]);

  function updateQuestionAt(index, updated) {
    setQuestions((current) => current.map((item, i) => i === index ? updated : item));
    setDirtyQuestionIds((current) => new Set(current).add(updated.id));
    setQuestionErrors({});
    setSaveState("idle");
  }

  function validateMeta(values) {
    const errors = {};
    if ((values.title ?? "").trim().length < 3) errors.title = "Title must be at least 3 characters.";
    if ((values.title ?? "").trim().length > 100) errors.title = "Title cannot exceed 100 characters.";
    if (!values.subjectId) errors.subjectId = "Select a subject.";
    if (!values.difficulty) errors.difficulty = "Select a difficulty.";
    if (!values.languageIds?.length) errors.languageIds = "Select at least one language.";
    return errors;
  }

  async function handleSaveMeta() {
    const errors = validateMeta(meta);
    setMetaErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingMeta(true);
    setSaveState("saving");
    const creating = !quiz?.id;
    try {
      const payload = {
        title: meta.title.trim(),
        description: meta.description?.trim() ?? "",
        subjectId: Number(meta.subjectId),
        difficulty: meta.difficulty,
        languageIds: meta.languageIds.map(Number),
      };

      if (creating) {
        const saved = await createQuiz(payload);
        if (!saved?.id) throw new Error("The server did not return the created quiz ID.");
        setQuiz(saved);
        setMeta(getQuizMeta(saved));
        await router.replace(`/create/${saved.id}`, undefined, { shallow: true });
      } else {
        const saved = await updateQuiz(quiz.id, payload);
        setQuiz(saved);
        setMeta(getQuizMeta(saved));
      }

      setSaveState("saved");
      toast.success(creating ? "Quiz created." : "Quiz details saved.");
    } catch (error) {
      setSaveState("error");
      toast.error(getErrorMessage(error, "Could not save quiz details."));
    } finally {
      setSavingMeta(false);
    }
  }

  function handleAddQuestion() {
    if (!quiz?.id) {
      toast.error("Save the quiz details before adding questions.");
      return;
    }
    if (questions.some((item) => String(item.id).startsWith("draft-"))) {
      toast.error("Save or remove the current question draft before adding another.");
      return;
    }
    const question = makeEmptyQuestion(meta.difficulty, questions.length + 1);
    setQuestions((current) => [...current, question]);
    setSelectedIndex(questions.length);
    setSaveState("idle");
  }

  async function handleSaveQuestion() {
    if (!quiz?.id || !activeQuestion) return;
    const errors = validateQuestion(activeQuestion, meta.difficulty);
    setQuestionErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingQuestion(true);
    setSaveState("saving");
    try {
      const payload = {
        text: activeQuestion.text.trim(),
        explanation: activeQuestion.explanation?.trim() ?? "",
        difficulty: activeQuestion.difficulty || meta.difficulty,
        position: selectedIndex + 1,
        choices: activeQuestion.answerChoices.map((choice, index) => ({
          id: typeof choice.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(choice.id)
            ? choice.id
            : undefined,
          text: choice.text.trim(),
          isCorrect: Boolean(choice.isCorrect),
          position: index + 1,
        })),
      };
      const isDraft = String(activeQuestion.id).startsWith("draft-");
      const updatePayload = { ...payload };
      delete updatePayload.position;
      const saved = isDraft
        ? await createQuestion(quiz.id, { quizId: quiz.id, ...payload })
        : await updateQuestion(quiz.id, activeQuestion.id, updatePayload);
      setQuestions((current) => current.map((item, index) => index === selectedIndex ? saved : item));
      setDirtyQuestionIds((current) => {
        const next = new Set(current);
        next.delete(activeQuestion.id);
        next.delete(saved.id);
        return next;
      });
      setQuestionErrors({});
      setSaveState("saved");
      toast.success("Question saved.");
    } catch (error) {
      setSaveState("error");
      toast.error(getErrorMessage(error, "Could not save question."));
    } finally {
      setSavingQuestion(false);
    }
  }

  async function handleRemoveQuestion(index) {
    const target = questions[index];
    if (!target) return;

    const isPersisted = !String(target.id).startsWith("draft-");
    if (isPersisted) {
      setSaveState("saving");
      try {
        await deleteQuestion(quiz.id, target.id);
      } catch (error) {
        setSaveState("error");
        toast.error(getErrorMessage(error, "Could not delete question."));
        return;
      }
    }

    const next = questions
      .filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, position: i + 1 }));

    setDirtyQuestionIds((current) => {
      const updated = new Set(current);
      updated.delete(target.id);
      return updated;
    });
    setQuestions(next);
    setSelectedIndex(next.length
      ? Math.min(Math.max(0, selectedIndex === index ? index : selectedIndex > index ? selectedIndex - 1 : selectedIndex), next.length - 1)
      : -1);

    if (isPersisted) {
      const persistedIds = next
        .filter((item) => !String(item.id).startsWith("draft-"))
        .map((item) => item.id);

      if (persistedIds.length) {
        try {
          await reorderQuestions(quiz.id, persistedIds);
        } catch (error) {
          try {
            const refreshed = await getQuestionsByQuiz(quiz.id);
            setQuestions(refreshed);
            setSelectedIndex(refreshed.length ? Math.min(index, refreshed.length - 1) : -1);
          } catch {}
          setSaveState("error");
          toast.error(getErrorMessage(error, "Question deleted, but the remaining order could not be saved. Reload to verify it."));
          return;
        }
      }
    }

    if (isPersisted) setSaveState("saved");
    toast.success("Question removed.");
  }

  async function handleReorder(fromIndex, toIndex) {
    if (
      toIndex < 0 ||
      toIndex >= questions.length ||
      fromIndex === toIndex ||
      questions.some((item) => String(item.id).startsWith("draft-"))
    ) return;

    const previousQuestions = questions;
    const previousSelectedIndex = selectedIndex;
    const reordered = [...questions];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    const positioned = reordered.map((item, index) => ({ ...item, position: index + 1 }));

    let nextSelectedIndex = selectedIndex;
    if (selectedIndex === fromIndex) nextSelectedIndex = toIndex;
    else if (fromIndex < selectedIndex && toIndex >= selectedIndex) nextSelectedIndex -= 1;
    else if (fromIndex > selectedIndex && toIndex <= selectedIndex) nextSelectedIndex += 1;

    setQuestions(positioned);
    setSelectedIndex(nextSelectedIndex);
    setSaveState("saving");

    try {
      await reorderQuestions(quiz.id, positioned.map((item) => item.id));
      setSaveState("saved");
    } catch (error) {
      setQuestions(previousQuestions);
      setSelectedIndex(previousSelectedIndex);
      setSaveState("error");
      toast.error(getErrorMessage(error, "Could not save the new question order."));
    }
  }

  async function handlePublish() {
    if (!canPublish) {
      toast.error(publishDisabledReason || "Complete the publishing requirements first.");
      return;
    }
    setPublishLoading(true);
    setPublishError(null);
    try {
      const updated = await publishQuiz(quiz.id);
      setQuiz((current) => ({ ...current, ...updated }));
      toast.success("Quiz published.");
    } catch (error) {
      const message = getErrorMessage(error, "Could not publish quiz.");
      setPublishError(message);
      toast.error(message);
    } finally {
      setPublishLoading(false);
    }
  }

  async function handleUnpublish() {
    if (!quiz?.id) return;
    setPublishLoading(true);
    setPublishError(null);
    try {
      const updated = await unpublishQuiz(quiz.id);
      setQuiz((current) => ({ ...current, ...updated }));
      toast.success("Quiz unpublished.");
    } catch (error) {
      const message = getErrorMessage(error, "Could not unpublish quiz.");
      setPublishError(message);
      toast.error(message);
    } finally {
      setPublishLoading(false);
    }
  }

  if (!router.isReady || loading) {
    return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>;
  }

  const status = quiz?.status ?? "draft";
  const canEdit = status !== "published";

  return (
    <div className="kyu-create-editor-motion mx-auto w-full max-w-[96rem] min-w-0 space-y-5 pb-8">
      <header className="kyu-create-editor-header flex min-w-0 flex-col gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-5">
        <Link
          href="/create"
          className="inline-flex min-h-9 w-fit items-center gap-2 rounded-lg pr-2 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:text-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.56l3.22 3.22a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 1 1 1.06 1.06l-3.22 3.22h10.69A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
          </svg>
          My quizzes
        </Link>

        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">
              QUIZ BUILDER
            </p>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
              {quiz?.title || (isNew ? "Create a quiz" : "Edit quiz")}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              Edit quiz details and questions.
            </p>
          </div>
          {quiz?.id && (
            <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
              {questions.length} {questions.length === 1 ? "question" : "questions"}
            </div>
          )}
        </div>
      </header>

      <section aria-label="Quiz editor workspace" className="kyu-create-editor-workspace min-w-0 space-y-4">
        <EditorToolbar
          status={status}
          saveState={saveState}
          hasErrors={!canPublish}
          publishDisabledReason={publishDisabledReason}
          onPreview={() => quiz?.id && router.push(`/library/${quiz.id}`)}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
          disabled={publishLoading || savingMeta || savingQuestion || !quiz}
          className="kyu-create-editor-toolbar rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] shadow-none dark:bg-[var(--md-sys-color-surface-container-low)]"
        />

        <div className="kyu-create-editor-grid grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(17rem,22rem)_minmax(0,1fr)] 2xl:gap-5">
          <aside aria-label="Quiz setup and question navigation" className="kyu-create-editor-sidebar min-w-0 space-y-4">
            <section className="kyu-create-editor-panel kyu-create-editor-setup min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 sm:p-4 lg:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">SETUP</p>
                  <h2 className="mt-1 text-base font-semibold text-[var(--md-sys-color-on-surface)]">Quiz details</h2>
                  <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
                    Help learners find your quiz.
                  </p>
                </div>
              </div>
              <QuizMetaForm
                values={meta}
                errors={metaErrors}
                subjects={subjects}
                languages={languages}
                onChange={(next) => { setMeta(next); setMetaErrors({}); setSaveState("idle"); }}
                disabled={savingMeta || !canEdit}
              />
              <div className="mt-5 flex justify-end border-t border-[var(--md-sys-color-outline-variant)] pt-4">
                <Button onClick={handleSaveMeta} loading={savingMeta} disabled={savingMeta || !canEdit}>
                  {isNew ? "Create quiz" : "Save details"}
                </Button>
              </div>
            </section>

            <section className="kyu-create-editor-panel kyu-create-editor-questions min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 sm:p-4">
              <QuestionList
                questions={questions}
                activeIndex={selectedIndex}
                validationMap={questionValidation}
                onSelect={(index) => { setSelectedIndex(index); setQuestionErrors({}); }}
                onAdd={handleAddQuestion}
                onRemove={handleRemoveQuestion}
                onReorder={handleReorder}
                disabled={!quiz?.id || !canEdit || savingQuestion}
                reorderDisabled={savingQuestion || questions.some((item) => String(item.id).startsWith("draft-"))}
              />
            </section>

            {quiz?.id && (
              <PublishControls
                status={status}
                metaReady={metaReady}
                hasErrors={hasQuestionErrors}
                hasUnsavedChanges={hasUnsavedChanges}
                errorCount={Object.keys(questionValidation).length}
                questionCount={questions.length}
                onPublish={handlePublish}
                onUnpublish={handleUnpublish}
                loading={publishLoading}
                publishError={publishError}
              />
            )}
          </aside>

          <main
            aria-label="Question editing area"
            className="kyu-create-question-stage min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 sm:p-5 lg:p-6"
          >
            {activeQuestion ? (
              <>
                <div className="mb-5 flex min-w-0 flex-col gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">
                      QUESTION EDITOR
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--md-sys-color-on-surface)]">
                      Question {selectedIndex + 1}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      Edit the question and answers.
                    </p>
                  </div>
                  <Button onClick={handleSaveQuestion} loading={savingQuestion} disabled={savingQuestion || !canEdit}>
                    Save question
                  </Button>
                </div>
                <div key={activeQuestion.id} className="kyu-create-question-content">
                <QuestionEditor
                  question={activeQuestion}
                  errors={questionErrors}
                  warnings={[]}
                  onChange={(next) => updateQuestionAt(selectedIndex, next)}
                  disabled={!canEdit || savingQuestion}
                />
                </div>
              </>
            ) : (
              <div className="flex min-h-[17.5rem] flex-col items-center justify-center gap-2 px-2 py-10 text-center sm:min-h-[32rem]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h8M8 12h8M8 17h5M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                  </svg>
                </span>
                <h2 className="mt-2 text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                  {quiz?.id ? "Choose a question to edit" : "Your editing space is ready"}
                </h2>
                <p className="max-w-sm text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                  {quiz?.id
                    ? "Choose a question or add one to start editing."
                    : "Save the quiz details, then add questions."}
                </p>
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}

QuizEditorPage.layout = "main";
