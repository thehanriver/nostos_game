export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type LeaderboardEntry = {
  username: string;
  score: number;
};

export type ScoresResponse = {
  username: string;
  personalBest: number;
  leaderboard: LeaderboardEntry[];
};

export type SubmitScoreRequest = {
  score: number;
  runId: string;
};

export type StartRunResponse = {
  runId: string;
};

export type SubmitScoreResponse = ScoresResponse & {
  isNewPersonalBest: boolean;
};

// on game itself on score
// this.decButton = createButton(this.scale.height * 0.65, 'Decrement', '#ff5555', async () => {
//   try {
//     const response = await fetch('/api/decrement', { method: 'POST' });
//     if (!response.ok) throw new Error(`API error: ${response.status}`);

//     const data = (await response.json()) as DecrementResponse;
//     this.count = data.count;
//     this.updateCountText();
//   } catch (error) {
//     console.error('Failed to decrement count:', error);
//   }
// });
