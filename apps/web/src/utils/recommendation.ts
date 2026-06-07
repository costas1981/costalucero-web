import { Experience } from 'shared';

const STORAGE_KEY = 'costalucero_genre_scores';

export function recordInteraction(genre: string, points: number) {
  if (!genre || genre === 'general') return;
  
  try {
    const scoresStr = localStorage.getItem(STORAGE_KEY);
    let scores: Record<string, number> = {};
    
    if (scoresStr) {
      scores = JSON.parse(scoresStr);
    }
    
    scores[genre] = (scores[genre] || 0) + points;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (e) {
    console.error('Error recording interaction score:', e);
  }
}

export function sortExperiencesByInterests(experiences: Experience[]): Experience[] {
  try {
    const scoresStr = localStorage.getItem(STORAGE_KEY);
    if (!scoresStr) return experiences;
    
    const scores = JSON.parse(scoresStr) as Record<string, number>;
    
    // Sort experiences by their genre score in descending order.
    // Preserves original order as fallback.
    return [...experiences].sort((a, b) => {
      const scoreA = scores[a.genre] || 0;
      const scoreB = scores[b.genre] || 0;
      if (scoreB !== scoreA) {
        return scoreB - scoreA;
      }
      return 0;
    });
  } catch (e) {
    console.error('Error sorting experiences by interests:', e);
    return experiences;
  }
}
