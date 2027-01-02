import { Button, Card, CardGrid } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { ArrowLeft, ArrowRight, Check, ListChecks, MapPin, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "../components/Badge.jsx";
import ComparePlantButton from "../components/ComparePlantButton.jsx";
import PlantImage from "../components/PlantImage.jsx";
import SavePlantButton from "../components/SavePlantButton.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { labelFor } from "../data/plants.js";
import { beginnerGuide } from "../data/recommendations.js";
import {
  getQuizRecommendations,
  getResolvedQuizAnswers,
  quizQuestions,
} from "../utils/plantQuiz.js";

export default function FindMyPlantPage() {
  const { t } = useLanguage();
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const isResultsStep = stepIndex >= quizQuestions.length;
  const currentQuestion = quizQuestions[stepIndex];
  const stepLabel = isResultsStep ? t("Results")
    : t("Question {current} of {total}", { current: stepIndex + 1, total: quizQuestions.length });
  const progress = isResultsStep
    ? 100
    : Math.round(((stepIndex + 1) / quizQuestions.length) * 100);
  const recommendations = useMemo(() => isResultsStep ? getQuizRecommendations(answers) : [], [answers, isResultsStep]);
  const heading = useRef(null);
  const previousStep = useRef(stepIndex);
  useEffect(() => {
    if (previousStep.current !== stepIndex) heading.current?.focus();
    previousStep.current = stepIndex;
  }, [stepIndex]);
  const resolvedAnswers = useMemo(() => getResolvedQuizAnswers(answers), [answers]);

  function chooseAnswer(questionId, value) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: value,
    }));
  }

  function navigateOptions(event, index) {
    const { options, id } = currentQuestion;
    const last = options.length - 1;
    const destination = {
      ArrowLeft: index ? index - 1 : last,
      ArrowUp: index ? index - 1 : last,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (!Number.isInteger(destination)) return;
    event.preventDefault();
    chooseAnswer(id, options[destination].value);
    event.currentTarget.parentElement.children[destination].focus();
  }

  function restartQuiz() {
    setAnswers({});
    setStepIndex(0);
  }

  return (
    <section className="page-section quiz-page">
      <div className="container">
        <div className="page-heading">
          <p className="eyebrow">
            <Sparkles size={16} aria-hidden="true" />
            {t("Plant recommendation quiz")}
          </p>
          <h1>{t("What plant is right for me?")}</h1>
          <p>
            {t("Choose your growing spot, climate, favourite plants and care level. Compare up to three matches and see what each needs to thrive.")}
          </p>
          {stepIndex === 0 && (
            <p>
              {t("A jade plant suits a bright windowsill if you can let the potting mix dry between waterings.")}{" "}
              <Link className="text-link" to="/plants/jade-plant">{t("Read the jade plant guide")}</Link>
            </p>
          )}
        </div>

        <div className="quiz-shell">
          <div className="quiz-progress" role="progressbar" aria-valuenow={progress} aria-label={t("Quiz progress: {progress}% complete", { progress })}>
            <span>{stepLabel}</span>
            <div className="quiz-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          {!isResultsStep ? (
            <div className="quiz-question" key={currentQuestion.id}>
              <h2 tabIndex={-1} ref={heading} id={`quiz-question-${currentQuestion.id}`}>
                <span className="sr-only">{stepLabel} </span>{t(currentQuestion.title)}
              </h2>
              <div
                className="quiz-options"
                role="radiogroup"
                aria-labelledby={`quiz-question-${currentQuestion.id}`}
              >
                {currentQuestion.options.map((option, index) => {
                  const selected = answers[currentQuestion.id] === option.value;

                  return (
                    <button
                      className={`quiz-option ${selected ? "selected" : ""}`.trim()}
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected || (!answers[currentQuestion.id] && index === 0) ? 0 : -1}
                      onKeyDown={event => navigateOptions(event, index)}
                      onClick={() => chooseAnswer(currentQuestion.id, option.value)}
                    >
                      <span className="quiz-option-label">{t(option.label)}</span>
                      <span className="quiz-option-check" aria-hidden="true">
                        {selected && <Check size={17} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="quiz-actions">
                <Button
                  disabled={stepIndex === 0}
                  onClick={() => setStepIndex((currentStep) => Math.max(currentStep - 1, 0))}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  {t("Back")}
                </Button>
                <Button onClick={restartQuiz}>
                  <RotateCcw size={17} aria-hidden="true" />
                  {t("Restart")}
                </Button>
                <Button variant="primary"
                  onClick={() => setStepIndex((currentStep) => currentStep + 1)}
                >
                  {stepIndex === quizQuestions.length - 1 ? t("See results") : t("Next")}
                  <ArrowRight size={18} aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="quiz-results">
              <SectionHeader headingRef={heading} eyebrow={t("Recommendations")} title={t("Your top matches")}>
                {t("These plants are the closest matches for your answers.")}
              </SectionHeader>

              {!["bright", "dim"].includes(resolvedAnswers.spot) && resolvedAnswers.climate === "not-sure" && (
                <div className="climate-prompt">
                  <MapPin size={18} aria-hidden="true" />
                  <p>
                    {t("Not sure about climate? Use the existing Find Your Climate feature before narrowing the finder.")}
                  </p>
                  <Link className="text-link" to="/finder#climate-finder">
                    {t("Find your climate")}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              )}

              <CardGrid className="three">
                {recommendations.length === 0 && <p role="status">{t("No documented match for this combination. Retake the quiz to try a different spot or explore the Finder.")}</p>}
                {recommendations.map(({ plant, reasons, caution }) => (
                  <Card className="quiz-result-card" key={plant.id}>
                    <PlantImage plant={plant} />
                    <div className="plant-card-body">
                      <div>
                        <p className="eyebrow">
                          <ListChecks size={16} aria-hidden="true" />
                          {t("Match")}
                        </p>
                        <h3>{t(plant.name)}</h3>
                        <div className="profile-badges plant-week-badges">
                          <Badge category="category" value={plant.category} />
                          <Badge category="difficulty" value={plant.difficulty} />
                          <span>{t(labelFor("type", plant.type))}</span>
                        </div>
                      </div>

                      <ul className="match-reasons">
                        {reasons.map((reason) => (
                          <li key={reason}>{t(reason)}</li>
                        ))}
                      </ul>
                      {caution && <p><strong>{t("Care note")}</strong> · {t(caution)}</p>}

                      <div className="plant-card-actions">
                        <Link className="text-link" to={`/plants/${plant.slug}`}>
                          {t("View plant")}
                          <ArrowRight size={17} aria-hidden="true" />
                        </Link>
                        <SavePlantButton plant={plant} />
                        <ComparePlantButton plant={plant} />
                      </div>
                    </div>
                  </Card>
                ))}
              </CardGrid>

              <div className="quiz-actions results-actions">
                <Link className="button secondary" to="/compare">{t("View plants added to Compare")}</Link>
                <Button onClick={restartQuiz}>
                  <RotateCcw size={17} aria-hidden="true" />
                  {t("Retake the quiz")}
                </Button>
                <Link className="button primary" to="/finder">
                  {t("Browse all plants")}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
        <ul className="guide-links">
          <li><Link to="/finder">{t("Filter plants by growing conditions")}</Link></li>
          <li><Link to={beginnerGuide}>{t("Seven houseplants for beginners")}</Link></li>
          <li><Link to="/low-maintenance-plants">{t("Low-maintenance plants")}</Link></li>
        </ul>
      </div>
    </section>
  );
}
