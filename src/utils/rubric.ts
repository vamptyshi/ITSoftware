import { RubricConcept } from '../types';

export interface RubricEvaluation {
  score: number; // 0 to 4 (in 0.5 increments)
  maxScore: 4;
  presentConcepts: RubricConcept[];
  missingConcepts: RubricConcept[];
  grammarNotes: string[];
  isPassing: boolean;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Offline approximate rubric grader for Written Definitions (Level 3 & Exam Sim).
 * Evaluates essential concepts via synonyms regardless of word order,
 * assigns partial credit out of 4 points, and separates conceptual vs grammar notes.
 */
export function evaluateWrittenDefinition(
  userAnswer: string,
  rubric: RubricConcept[] | undefined,
  canonicalAnswer: string
): RubricEvaluation {
  const trimmed = userAnswer.trim();
  const normalized = normalize(trimmed);

  if (!trimmed) {
    return {
      score: 0,
      maxScore: 4,
      presentConcepts: [],
      missingConcepts: rubric ?? [],
      grammarNotes: ['No escribiste respuesta.'],
      isPassing: false,
    };
  }

  const concepts = rubric && rubric.length > 0
    ? rubric
    : [
        {
          concept: 'core meaning',
          labelEs: 'Idea central de la definición',
          synonyms: normalize(canonicalAnswer)
            .split(' ')
            .filter((w) => w.length > 4),
          weight: 4,
        },
      ];

  const presentConcepts: RubricConcept[] = [];
  const missingConcepts: RubricConcept[] = [];
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const item of concepts) {
    totalWeight += item.weight;
    const matched = item.synonyms.some((syn) => {
      const s = normalize(syn);
      if (!s) return false;
      if (normalized.includes(s)) return true;
      // Also allow partial stem match for words >= 5 chars
      if (s.length >= 5) {
        const stem = s.slice(0, Math.max(4, s.length - 2));
        return normalized.includes(stem);
      }
      return false;
    });

    if (matched) {
      presentConcepts.push(item);
      earnedWeight += item.weight;
    } else {
      missingConcepts.push(item);
    }
  }

  const rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 4 : 0;
  // Round to nearest 0.5
  const score = Math.min(4, Math.max(0, Math.round(rawScore * 2) / 2));

  // Separate lightweight grammar/style observations from conceptual grading
  const grammarNotes: string[] = [];
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount < 5) {
    grammarNotes.push(
      'Tu respuesta es muy breve (< 5 palabras). En el examen conviene escribir una oración completa en inglés.'
    );
  }
  if (/^[a-z]/.test(trimmed)) {
    grammarNotes.push('Consejo de redacción: comienza la definición con mayúscula.');
  }
  if (!/[.!?]$/.test(trimmed)) {
    grammarNotes.push('Consejo de redacción: cierra la oración con punto final.');
  }
  if (/\b(es|una|un|los|las|para|que|porque)\b/i.test(trimmed)) {
    grammarNotes.push(
      'Se detectaron palabras en español. Recuerda que el examen final de SCUT es completamente en inglés.'
    );
  }

  return {
    score,
    maxScore: 4,
    presentConcepts,
    missingConcepts,
    grammarNotes,
    isPassing: score >= 2.5,
  };
}
