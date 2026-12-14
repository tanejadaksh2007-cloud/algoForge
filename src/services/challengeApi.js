import axios from 'axios';

// Same-origin serverless proxy (Vercel /api/daily & Vite dev middleware) avoids shared-API 429 rate limits
const PRIMARY_API_URL = '/api/daily';
// Fallback CORS-enabled public API (used on static hosts like GitHub Pages without serverless functions)
const FALLBACK_API_URL = 'https://alfa-leetcode-api.onrender.com/daily';

// Optional non-secret environment variable override
const CUSTOM_API_URL = import.meta.env && import.meta.env.VITE_CHALLENGE_API_URL;

// Axios instance with default configuration and timeout
const apiClient = axios.create({
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
});

/**
 * Normalizes raw API response into a consistent challenge model.
 * Supports both flat API responses and nested LeetCode GraphQL payloads.
 */
export function normalizeChallenge(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Received malformed response from challenge API.');
  }

  const nested = data.question && typeof data.question === 'object' ? data.question : null;

  const title =
    data.questionTitle ||
    data.title ||
    nested?.title ||
    'Daily Challenge';

  const rawDifficulty = data.difficulty || nested?.difficulty || '';
  const difficulty = rawDifficulty
    ? rawDifficulty.charAt(0).toUpperCase() + rawDifficulty.slice(1).toLowerCase()
    : 'Unknown';

  const rawLink = data.questionLink || data.link;
  const slug = data.titleSlug || nested?.titleSlug;
  let url = null;
  if (rawLink) {
    url = rawLink.startsWith('/') ? `https://leetcode.com${rawLink}` : rawLink;
  } else if (slug) {
    url = `https://leetcode.com/problems/${slug}/`;
  }

  const rawTopicTags = Array.isArray(data.topicTags)
    ? data.topicTags
    : Array.isArray(nested?.topicTags)
      ? nested.topicTags
      : null;

  let tags = [];
  if (rawTopicTags) {
    tags = rawTopicTags.map((tag) => (typeof tag === 'object' ? tag.name : tag)).filter(Boolean);
  } else if (Array.isArray(data.tags)) {
    tags = data.tags.filter(Boolean);
  }

  const date = data.date || null;
  const questionId =
    data.questionFrontendId ||
    data.questionId ||
    nested?.frontendQuestionId ||
    nested?.questionFrontendId ||
    null;

  return {
    id: questionId,
    title,
    difficulty,
    url,
    tags,
    date,
    isPaidOnly: Boolean(data.isPaidOnly ?? nested?.isPaidOnly),
  };
}

function formatAxiosError(error) {
  let message = "Unable to load today's coding challenge.";

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    message = 'Request timed out. The challenge service took too long to respond.';
  } else if (error.response) {
    if (error.response.status === 429) {
      message = 'Rate limit reached (429). The challenge API is temporarily busy — please wait a moment and retry.';
    } else {
      message = `Server responded with status ${error.response.status}: ${error.response.statusText || 'Error'}`;
    }
  } else if (error.request) {
    message = 'Network error: Unable to reach the coding challenge service. Check your internet connection.';
  } else if (error.message) {
    message = error.message;
  }

  const err = new Error(message);
  err.originalError = error;
  return err;
}

/**
 * Fetches the daily coding challenge using Axios.
 * Tries the same-origin /api/daily endpoint first, then falls back to the public API.
 * Accepts an optional AbortSignal for cancellation.
 */
export async function fetchDailyChallenge(signal) {
  const endpoints = CUSTOM_API_URL ? [CUSTOM_API_URL] : [PRIMARY_API_URL, FALLBACK_API_URL];
  let lastError = null;

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.get(endpoint, { signal });
      return normalizeChallenge(response.data);
    } catch (error) {
      if (axios.isCancel(error) || error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        const cancelErr = new Error('Request was canceled');
        cancelErr.isCanceled = true;
        throw cancelErr;
      }
      lastError = error;
    }
  }

  throw formatAxiosError(lastError);
}
