import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DecrementResponse,
  IncrementResponse,
  InitResponse,
  ScoresResponse,
  StartRunResponse,
  SubmitScoreRequest,
  SubmitScoreResponse,
} from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();
const LEADERBOARD_KEY = 'global-high-scores';
const LEADERBOARD_SIZE = 10;
const SCORE_RUN_PREFIX = 'score-run:';
const SCORE_RUN_MAX_AGE_MS = 6 * 60 * 60 * 1000;

const getScores = async (username: string): Promise<ScoresResponse> => {
  const [personalBest, rankedScores] = await Promise.all([
    redis.zScore(LEADERBOARD_KEY, username),
    redis.zRange(LEADERBOARD_KEY, 0, LEADERBOARD_SIZE - 1, {
      by: 'rank',
      reverse: true,
    }),
  ]);

  return {
    username,
    personalBest: personalBest ?? 0,
    leaderboard: rankedScores.map((entry) => ({
      username: entry.member,
      score: entry.score,
    })),
  };
};

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});

api.get('/scores', async (c) => {
  const username = await reddit.getCurrentUsername();
  return c.json<ScoresResponse>(await getScores(username ?? 'anonymous'));
});

api.post('/score-runs', async (c) => {
  const username = await reddit.getCurrentUsername();

  if (!username) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'A Reddit account is required' },
      401
    );
  }

  const runId = crypto.randomUUID();
  await redis.set(
    `${SCORE_RUN_PREFIX}${runId}`,
    `${username}|${Date.now()}`,
    { expiration: new Date(Date.now() + SCORE_RUN_MAX_AGE_MS) }
  );
  return c.json<StartRunResponse>({ runId });
});

api.post('/scores', async (c) => {
  const username = await reddit.getCurrentUsername();

  if (!username) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'A Reddit account is required' },
      401
    );
  }

  const input = await c.req.json<SubmitScoreRequest>();
  const submittedScore = input.score;
  const runId = input.runId;

  if (
    !Number.isSafeInteger(submittedScore) ||
    submittedScore < 0 ||
    submittedScore > 10_000_000 ||
    !/^[0-9a-f-]{36}$/i.test(runId)
  ) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Score must be a valid positive integer' },
      400
    );
  }

  const runKey = `${SCORE_RUN_PREFIX}${runId}`;
  const runRecord = await redis.get(runKey);

  if (!runRecord) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Run is missing, expired, or already used' },
      400
    );
  }

  const separatorIndex = runRecord.lastIndexOf('|');
  const runUsername = runRecord.slice(0, separatorIndex);
  const startedAtMs = Number(runRecord.slice(separatorIndex + 1));
  const elapsedMs = Date.now() - startedAtMs;
  const elapsedSeconds = Math.max(0, elapsedMs / 1000);
  const secretBossAllowance = elapsedSeconds >= 150 ? 100_000 : 0;
  const maximumPlausibleScore = Math.floor(
    5_000 + elapsedSeconds * 400 + secretBossAllowance
  );

  if (
    separatorIndex <= 0 ||
    runUsername !== username ||
    !Number.isFinite(startedAtMs) ||
    elapsedMs < 0 ||
    elapsedMs > SCORE_RUN_MAX_AGE_MS ||
    submittedScore > maximumPlausibleScore
  ) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Score is not plausible for this run' },
      400
    );
  }

  await redis.del(runKey);

  const previousBest = (await redis.zScore(LEADERBOARD_KEY, username)) ?? 0;
  const isNewPersonalBest = submittedScore > previousBest;

  if (isNewPersonalBest) {
    await redis.zAdd(LEADERBOARD_KEY, {
      member: username,
      score: submittedScore,
    });
  }

  return c.json<SubmitScoreResponse>({
    ...(await getScores(username)),
    isNewPersonalBest,
  });
});
