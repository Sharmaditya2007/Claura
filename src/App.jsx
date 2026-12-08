import React, { useState } from 'react';
import Preloader from './components/Preloader';
import SolutionIntro from './components/SolutionIntro';
import SpatialBackdrop3D from './components/SpatialBackdrop3D';
import CursorSpotlight from './components/CursorSpotlight';
import CustomCursor from './components/CustomCursor';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ExercisesHub from './pages/ExercisesHub';
import SpeakingPractice from './pages/SpeakingPractice';
import SmartFeedback from './pages/SmartFeedback';
import StructuredLessons from './pages/StructuredLessons';
import MyProgress from './pages/MyProgress';
import SavedExpressions from './pages/SavedExpressions';
import { LESSONS } from './data/lessons';
import {
  loadProgress,
  setLearningLevel,
  recordFeedbackSession,
  recordExerciseAttempt,
  saveRolePlaySession,
  saveExpression,
  removeSavedExpression,
  recordQuizAnswer,
  markLessonCompleted,
  resetAllProgress,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(() => loadProgress());
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState(null);

  const handleSubmitTranscript = (transcriptText) => {
    setFeedbackDraft(transcriptText);
    setActiveTab('feedback');
  };

  const handleAnalysisComplete = (analysis) => {
    setProgress(recordFeedbackSession(analysis));
  };

  const handleQuizAnswered = (isCorrect) => {
    setProgress(recordQuizAnswer(isCorrect));
  };

  const handleCompleteLesson = (lessonId) => {
    setProgress(markLessonCompleted(lessonId));
  };

  const handleOpenLesson = (lessonId) => {
    setSelectedLessonId(lessonId);
    setActiveTab('lessons');
  };

  const handleOpenRecommendedLesson = (topicName) => {
    const match = LESSONS.find(
      (l) => l.category.toLowerCase() === (topicName || '').toLowerCase()
    );
    setSelectedLessonId(match ? match.id : LESSONS[0].id);
    setActiveTab('lessons');
  };

  const handleLaunchExercise = (exerciseId) => {
    setSelectedExerciseId(exerciseId);
    setActiveTab('exercises');
  };

  const handleChangeLevel = (lvl) => {
    setProgress(setLearningLevel(lvl));
  };

  const handleRecordAttempt = (attempt) => {
    setProgress(recordExerciseAttempt(attempt));
  };

  const handleSaveRolePlay = (session) => {
    setProgress(saveRolePlaySession(session));
  };

  const handleSaveExpression = (expr) => {
    setProgress(saveExpression(expr));
  };

  const handleRemoveExpression = (id) => {
    setProgress(removeSavedExpression(id));
  };

  const handleResetProgress = () => {
    setProgress(resetAllProgress());
  };

  return (
    <>
      <Preloader />
      <SolutionIntro key={activeTab} tab={activeTab} />
      <SpatialBackdrop3D />
      <CursorSpotlight />
      <CustomCursor />
      <div className="min-h-screen bg-black text-white flex relative">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab !== 'lessons') setSelectedLessonId(null);
            if (tab !== 'exercises') setSelectedExerciseId(null);
            setActiveTab(tab);
          }}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        <main className="flex-1 lg:pl-64 min-w-0 relative z-10">
          <div key={activeTab} className="clario-page-3d pt-20 lg:pt-10 pb-14 px-5 sm:px-8 lg:px-10 max-w-6xl mx-auto w-full">
            {activeTab === 'dashboard' && (
              <Dashboard
                progress={progress}
                onNavigate={setActiveTab}
                onOpenLesson={handleOpenLesson}
                onLaunchExercise={handleLaunchExercise}
              />
            )}
            {activeTab === 'exercises' && (
              <ExercisesHub
                level={progress.level}
                initialExerciseId={selectedExerciseId}
                attempts={progress.exerciseAttempts || []}
                onChangeLevel={handleChangeLevel}
                onRecordAttempt={handleRecordAttempt}
                onSaveSession={handleSaveRolePlay}
                onSaveExpression={handleSaveExpression}
              />
            )}
            {activeTab === 'speaking' && (
              <SpeakingPractice onSubmitTranscript={handleSubmitTranscript} />
            )}
            {activeTab === 'feedback' && (
              <SmartFeedback
                initialText={feedbackDraft}
                onAnalysisComplete={handleAnalysisComplete}
                onOpenRecommendedLesson={handleOpenRecommendedLesson}
                onQuizAnswered={handleQuizAnswered}
              />
            )}
            {activeTab === 'lessons' && (
              <StructuredLessons
                completedLessons={progress.completedLessons}
                initialLessonId={selectedLessonId}
                onCompleteLesson={handleCompleteLesson}
                onQuizAnswered={handleQuizAnswered}
              />
            )}
            {activeTab === 'progress' && (
              <MyProgress
                progress={progress}
                onResetProgress={handleResetProgress}
                onLaunchExercise={handleLaunchExercise}
              />
            )}
            {activeTab === 'saved' && (
              <SavedExpressions
                progress={progress}
                onChangeLevel={handleChangeLevel}
                onRemoveExpression={handleRemoveExpression}
              />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
