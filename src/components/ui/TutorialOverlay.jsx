import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import './TutorialOverlay.css';

const TUTORIAL_STEPS = [
  {
    title: 'Welcome to Gav\'s World!',
    content: 'This is a strategic card battle game. Your goal is to reduce the enemy\'s HP to zero before they do the same to you.',
    icon: '!'
  },
  {
    title: 'Energy System',
    content: 'You start with 1 energy and gain 1 more each turn (max 10). Cards cost energy to play - the cost is shown in the top-left corner.',
    icon: 'E'
  },
  {
    title: 'Playing Creatures',
    content: 'Click a creature card in your hand to select it, then click an empty slot on the battlefield to summon it. Creatures can attack the turn after they are summoned.',
    icon: 'C'
  },
  {
    title: 'Attacking',
    content: 'Click a creature you control to select it as an attacker. Then click an enemy creature to attack it, or click the enemy hero area to attack directly.',
    icon: 'A'
  },
  {
    title: 'Card Types',
    content: 'Creatures stay on the field. Spells have instant effects. Traps activate when conditions are met. Equipment attaches to creatures to boost stats.',
    icon: 'T'
  },
  {
    title: 'Special Abilities',
    content: 'Cards can have abilities like Taunt (must be attacked first), Flying (bypasses non-flying taunts), or Divine Shield (blocks one attack).',
    icon: 'S'
  },
  {
    title: 'Dragon Companion',
    content: 'Your dragon companion may randomly trigger helpful abilities during battle. Bond with your dragon to increase its power!',
    icon: 'D'
  },
  {
    title: 'Ready to Battle!',
    content: 'Start with the Training Dummy to practice. Win battles to earn coins for card packs and unlock stronger opponents. Good luck!',
    icon: 'GO'
  }
];

function TutorialOverlay({ isOpen, onClose, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete?.();
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete?.();
    onClose();
  };

  const step = TUTORIAL_STEPS[currentStep];
  const isLastStep = currentStep === TUTORIAL_STEPS.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="tutorial-overlay">
          <motion.div
            className="tutorial-modal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="tutorial-icon">{step.icon}</div>

            <h2 className="tutorial-title">{step.title}</h2>
            <p className="tutorial-content">{step.content}</p>

            <div className="tutorial-progress">
              {TUTORIAL_STEPS.map((_, index) => (
                <div
                  key={index}
                  className={`progress-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
                />
              ))}
            </div>

            <div className="tutorial-actions">
              {currentStep > 0 && (
                <Button variant="secondary" size="small" onClick={handlePrev}>
                  BACK
                </Button>
              )}

              {!isLastStep && (
                <button className="skip-btn" onClick={handleSkip}>
                  Skip Tutorial
                </button>
              )}

              <Button variant="primary" onClick={handleNext}>
                {isLastStep ? 'START PLAYING' : 'NEXT'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default TutorialOverlay;
