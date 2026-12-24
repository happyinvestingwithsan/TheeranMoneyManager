import React, { useEffect, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
import { sound } from '../utils/soundEngine';

const TOUR_STEPS = [
  {
    id: 'welcome',
    target: 'sprouty',
    emoji: '🌱',
    title: 'Hi! Meet Sprouty!',
    text: 'I am Sprouty, your money buddy! Together we will grow your coins, save for big dreams, and plant kindness flowers.',
    speak: 'Hi! I am Sprouty, your money buddy! Together we will grow your coins, save for big dreams, and plant kindness flowers.',
  },
  {
    id: 'earn',
    target: 'earn-btn',
    emoji: '🪙',
    title: '1. Tap Earn to Add Money',
    text: 'Got pocket money, a gift, or finished a chore? Tap the yellow Earn button to add your shiny coins!',
    speak: 'Step 1: Tap Earn to add money! When you get pocket money, a gift, or finish a chore, tap the yellow Earn button.',
  },
  {
    id: 'jars',
    target: 'jars',
    emoji: '🌟',
    title: '2. Your 3 Magic Jars',
    text: 'Whenever you earn money, Sprouty helps you share it into 3 jars: Spend Wallet (50%), Savings Jar (30%), and Kindness Seeds (20%)!',
    speak: 'Step 2: Your 3 Magic Jars! Whenever you earn money, we share it into Spend Wallet, Savings Jar, and Kindness Seeds.',
  },
  {
    id: 'spend',
    target: 'spend-btn',
    emoji: '🛍️',
    title: '3. Tap Spend When You Buy',
    text: 'Buying a snack or toy? Tap Spend! Sprouty will ask: Is it a Need (important) or a Want (fun treat)?',
    speak: 'Step 3: Tap Spend when you buy something! Sprouty will ask if it is a Need or a Want.',
  },
  {
    id: 'save',
    target: 'save-btn',
    emoji: '🌳',
    title: '4. Tap Save for Big Dreams',
    text: 'Want a LEGO set, bike, or game? Tap Save to water your Savings Goals and watch the green bar fill up!',
    speak: 'Step 4: Tap Save for big dreams! Water your Savings Goals and watch the green bar fill up!',
  },
  {
    id: 'give',
    target: 'give-btn',
    emoji: '🌸',
    title: '5. Plant Kindness Seeds!',
    text: 'When you share or help someone, tap Give Seeds! Every seed blooms a magic flower in your Kindness Garden!',
    speak: 'Step 5: Plant Kindness Seeds! When you share or help someone, tap Give Seeds and watch a magic flower bloom!',
  },
  {
    id: 'ready',
    target: 'earn-btn',
    emoji: '🚀',
    title: "You're the Boss Now!",
    text: 'You know everything! Tap "Start Playing!" below, then tap Earn to add your very first coins!',
    speak: "You're the boss now! Tap Start Playing, then tap Earn to add your very first coins!",
  },
];

export function TutorialTour({ isOpen, onClose, muted }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);

  const step = TOUR_STEPS[stepIndex];

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(
    (text) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.95;
      utter.pitch = 1.15;
      window.speechSynthesis.speak(utter);
    },
    []
  );

  const updateSpotlight = useCallback(() => {
    if (!isOpen || !step?.target) return;
    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      return;
    }
    setStepIndex(0);
  }, [isOpen, stopSpeech]);

  useEffect(() => {
    if (!isOpen) return;
    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const timer = setTimeout(updateSpotlight, 260);
    window.addEventListener('resize', updateSpotlight);
    window.addEventListener('scroll', updateSpotlight, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateSpotlight);
      window.removeEventListener('scroll', updateSpotlight, true);
    };
  }, [isOpen, stepIndex, step.target, updateSpotlight]);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  if (!isOpen) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;
  // Place card at top if the spotlighted element is in the lower half of the viewport
  const cardAtTop = rect ? rect.top > window.innerHeight * 0.48 : false;

  const handleNext = () => {
    stopSpeech();
    if (isLast) {
      sound.playGoalReached();
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#34d399', '#f472b6', '#38bdf8'],
      });
      onClose();
    } else {
      sound.playTap();
      setStepIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    stopSpeech();
    sound.playTap();
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleSkip = () => {
    stopSpeech();
    sound.playTap();
    onClose();
  };

  return (
    <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="Kid Tutorial">
      {rect && (
        <div
          className="tour-spotlight"
          style={{
            top: Math.max(6, rect.top - 8),
            left: Math.max(6, rect.left - 8),
            width: rect.width + 16,
            height: rect.height + 16,
          }}
        />
      )}

      <div className={`tour-card ${cardAtTop ? 'tour-card-top' : 'tour-card-bottom'}`}>
        <div className="tour-card-header">
          <span className="tour-step-pill">
            Step {stepIndex + 1} of {TOUR_STEPS.length}
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="tour-read-btn"
              onClick={() => speakText(step.speak)}
              title="Read aloud"
            >
              <Volume2 size={16} /> Read to Me
            </button>
            <button type="button" className="tour-skip-btn" onClick={handleSkip}>
              Skip
            </button>
          </div>
        </div>

        <div className="tour-body">
          <div className="tour-emoji">{step.emoji}</div>
          <div>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        </div>

        <div className="tour-dots">
          {TOUR_STEPS.map((s, idx) => (
            <span
              key={s.id}
              className={`tour-dot ${idx === stepIndex ? 'active' : ''}`}
            />
          ))}
        </div>

        <div className="tour-actions">
          {stepIndex > 0 ? (
            <button type="button" className="tour-back-btn" onClick={handleBack}>
              ← Back
            </button>
          ) : (
            <span />
          )}

          <button type="button" className="tour-next-btn" onClick={handleNext}>
            {isLast ? 'Start Playing! 🎉' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
