const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';
const DAILY_QUERY = `
  query questionOfToday {
    activeDailyCodingChallengeQuestion {
      date
      link
      question {
        frontendQuestionId: questionFrontendId
        title
        titleSlug
        difficulty
        isPaidOnly
        topicTags {
          name
        }
      }
    }
  }
`;

/**
 * Fetches today's LeetCode Daily Coding Challenge directly from LeetCode GraphQL.
 */
export async function fetchFromLeetCodeGraphQL() {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: 'https://leetcode.com',
    },
    body: JSON.stringify({ query: DAILY_QUERY }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL responded with status ${response.status}`);
  }

  const payload = await response.json();
  const daily = payload?.data?.activeDailyCodingChallengeQuestion;
  if (!daily || !daily.question) {
    throw new Error('Malformed response from LeetCode GraphQL');
  }

  const q = daily.question;
  return {
    questionFrontendId: q.frontendQuestionId || null,
    questionTitle: q.title,
    difficulty: q.difficulty,
    questionLink: daily.link
      ? `https://leetcode.com${daily.link}`
      : `https://leetcode.com/problems/${q.titleSlug}/`,
    topicTags: Array.isArray(q.topicTags) ? q.topicTags : [],
    date: daily.date || null,
    isPaidOnly: Boolean(q.isPaidOnly),
  };
}

function secondsUntilNextUtcMidnight() {
  const now = new Date();
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    5,
    0
  );
  return Math.max(60, Math.floor((nextMidnight - now.getTime()) / 1000));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const data = await fetchFromLeetCodeGraphQL();
    const sMaxAge = Math.min(3600, secondsUntilNextUtcMidnight());
    res.setHeader(
      'Cache-Control',
      `public, s-maxage=${sMaxAge}, stale-while-revalidate=86400`
    );
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'Unable to fetch daily challenge from LeetCode',
    });
  }
}
