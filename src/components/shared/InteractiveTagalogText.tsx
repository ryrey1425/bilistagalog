import React from 'react';
import { useApp } from '../../context/AppContext';
import { displayTagalog } from '../../utils/diacritics';
import { grammarRoleClass, tokenizeTagalogSentence } from '../../utils/grammarTokens';
import { cn } from '../../utils/cn';

interface InteractiveTagalogTextProps {
  plain: string;
  stressed?: string;
  className?: string;
  forceHideColor?: boolean;
  forceNativeDiacritics?: boolean;
  disableWordLookup?: boolean;
}

/**
 * Renders any Tagalog sentence with:
 * 1) Learner View (stress diacritics) vs. Native View toggle
 * 2) Toggleable 5-color Grammatical Alignment highlighting (Emerald/Sky/Amber/Violet/Rose)
 * 3) Global click-any-word instant Dictionary & Morphology popover
 */
export const InteractiveTagalogText: React.FC<InteractiveTagalogTextProps> = ({
  plain,
  stressed,
  className,
  forceHideColor = false,
  forceNativeDiacritics = false,
  disableWordLookup = false,
}) => {
  const { settings, openWordPopover } = useApp();

  const effectiveMode = forceNativeDiacritics ? 'native' : settings.diacriticMode;
  const textToShow = displayTagalog(plain, stressed, effectiveMode);
  const showColor = settings.colorGrammar && !forceHideColor;
  const tokens = tokenizeTagalogSentence(textToShow);

  return (
    <span className={cn('text-pretty leading-relaxed', className)}>
      {tokens.map((tok, idx) => {
        if (!tok.isClickable) {
          return <React.Fragment key={idx}>{tok.raw}</React.Fragment>;
        }

        const roleCls = showColor ? grammarRoleClass(tok.role) : '';

        if (disableWordLookup) {
          return (
            <span key={idx} className={roleCls}>
              {tok.raw}
            </span>
          );
        }

        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openWordPopover(tok.cleanWord, e.currentTarget.getBoundingClientRect());
            }}
            title={`Inspect "${tok.cleanWord}"`}
            className={cn(
              'inline rounded px-0.5 -mx-0.5 transition-colors duration-150 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer text-left',
              roleCls
            )}
          >
            {tok.raw}
          </button>
        );
      })}
    </span>
  );
};
