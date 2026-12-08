import React, { useState } from 'react';
import Preloader from './components/Preloader';
import CursorSpotlight from './components/CursorSpotlight';
import CustomCursor from './components/CustomCursor';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SpeakingPractice from './pages/SpeakingPractice';
import SmartFeedback from './pages/SmartFeedback';
import StructuredLessons from './pages/StructuredLessons';
import MyProgress from './pages/MyProgress';
import { LESSONS } from './data/lessons';
import {
  loadProgress,
  recordFeedbackSession,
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

  const handleSubmitTranscript = (transcriptText) => {
    setFeedbackDraft(transcriptText);
    setActiveTab('feedback');
  };

  const handleAnalysisComplete = (analysis) => {
    const updated = recordFeedbackSession(analysis);
    setProgress(updated);
  };

  const handleQuizAnswered = (isCorrect) => {
    const updated = recordQuizAnswer(isCorrect);
    setProgress(updated);
  };

  const handleCompleteLesson = (lessonId) => {
    const updated = markLessonCompleted(lessonId);
    setProgress(updated);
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

  const handleResetProgress = () => {
    const fresh = resetAllProgress();
    setProgress(fresh);
  };

  return (
    <>
      <Preloader />
      <CursorSpotlight />
      <CustomCursor />
      <div className="min-h-screen bg-black text-white flex relative">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'lessons') setSelectedLessonId(null);
          setActiveTab(tab);
        }}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 lg:pl-64 min-w-0 relative z-10">
        <div className="pt-20 lg:pt-10 pb-14 px-5 sm:px-8 lg:px-10 max-w-6xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <Dashboard
            progress={progress}
            onNavigate={setActiveTab}
            onOpenLesson={handleOpenLesson}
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
          />
        )}
        </div>
      </main>
    </div>
    </>
  );
}
