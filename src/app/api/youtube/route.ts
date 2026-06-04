import { NextRequest, NextResponse } from 'next/server';

interface YouTubeSearchItem {
  id: {
    videoId: string;
  };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      medium: {
        url: string;
      };
    };
    channelTitle: string;
  };
}

interface YouTubeVideoStatsItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    channelTitle: string;
    thumbnails: {
      medium?: {
        url: string;
      };
      high?: {
        url: string;
      };
      default?: {
        url: string;
      };
    };
  };
  statistics?: {
    viewCount?: string;
  };
}

function tokenizeQuery(query: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'for', 'and', 'or', 'to', 'of', 'in', 'on', 'with', 'is', 'are',
    'course', 'tutorial', 'learn', 'basics', 'introduction',
  ]);

  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function computeRelevanceScore(queryTokens: string[], title: string, description: string): number {
  if (queryTokens.length === 0) return 0;

  const titleLower = title.toLowerCase();
  const descriptionLower = description.toLowerCase();
  let score = 0;

  for (const token of queryTokens) {
    if (titleLower.includes(token)) score += 3;
    if (descriptionLower.includes(token)) score += 1;
  }

  return score;
}

async function fetchMostViewedByTopicFromApi(query: string, maxResults: number) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || apiKey === 'your_youtube_api_key_here') {
    return null;
  }

  const safeMax = Math.min(Math.max(maxResults, 1), 10);
  const searchPool = Math.min(30, Math.max(safeMax * 3, 15));
  const queryTokens = tokenizeQuery(query);

  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
    `${query} tutorial`
  )}&type=video&maxResults=${searchPool}&key=${apiKey}&order=viewCount&videoEmbeddable=true&relevanceLanguage=en`;

  const searchResponse = await fetch(searchUrl, { cache: 'no-store' });
  if (!searchResponse.ok) {
    return null;
  }

  const searchData = await searchResponse.json();
  const searchItems: YouTubeSearchItem[] = searchData.items || [];
  if (searchItems.length === 0) {
    return [];
  }

  const ids = searchItems.map((item) => item.id.videoId).filter(Boolean);
  const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${encodeURIComponent(
    ids.join(',')
  )}&key=${apiKey}`;

  const statsResponse = await fetch(statsUrl, { cache: 'no-store' });
  if (!statsResponse.ok) {
    return null;
  }

  const statsData = await statsResponse.json();
  const statsItems: YouTubeVideoStatsItem[] = statsData.items || [];
  const byId = new Map(statsItems.map((item) => [item.id, item]));

  const ranked = ids
    .map((videoId) => {
      const item = byId.get(videoId);
      if (!item) return null;

      const title = item.snippet.title;
      const description = item.snippet.description || '';
      const relevanceScore = computeRelevanceScore(queryTokens, title, description);
      const viewCount = Number(item.statistics?.viewCount || 0);

      return {
        videoId,
        title,
        description,
        thumbnail:
          item.snippet.thumbnails.high?.url ||
          item.snippet.thumbnails.medium?.url ||
          item.snippet.thumbnails.default?.url ||
          `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        channelTitle: item.snippet.channelTitle,
        viewCount,
        relevanceScore,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relevant = ranked.filter((video) => video.relevanceScore > 0);
  const pool = relevant.length > 0 ? relevant : ranked;

  pool.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
    return b.viewCount - a.viewCount;
  });

  return pool.slice(0, safeMax);
}

// Scrape YouTube search results without API key with better filtering
async function scrapeYouTubeSearch(query: string, maxResults: number, sortBy: 'relevance' | 'viewCount' | 'rating' = 'viewCount') {
  try {
    const searchQuery = encodeURIComponent(`${query} tutorial`);
    const sortParam = sortBy === 'viewCount' ? '&sp=CAMSAg%3D%3D' : ''; // CAMSAg sorts by view count
    const url = `https://www.youtube.com/results?search_query=${searchQuery}${sortParam}`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch YouTube search');
    }

    const html = await response.text();
    
    // Extract video data from the page with better regex
    const videoIdRegex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
    const videoIds: string[] = [];
    const videosMap = new Map<string, { title: string; channel: string }>();
    
    // Extract all video IDs
    let match;
    while ((match = videoIdRegex.exec(html)) !== null && videoIds.length < maxResults * 5) {
      if (!videoIds.includes(match[1])) {
        videoIds.push(match[1]);
      }
    }
    
    // Extract titles and channels
    const lines = html.split('\n');
    for (const line of lines) {
      const titleMatch = line.match(/"title":\{"runs":\[\{"text":"([^"]+)"\}\]/);
      const channelMatch = line.match(/"shortBylineText":\{"runs":\[\{"text":"([^"]+)"/);
      
      if (titleMatch && channelMatch) {
        const videoIdMatch = line.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
        if (videoIdMatch) {
          videosMap.set(videoIdMatch[1], {
            title: titleMatch[1],
            channel: channelMatch[1],
          });
        }
      }
    }

    const videos = [];
    for (let i = 0; i < Math.min(videoIds.length, maxResults); i++) {
      const videoId = videoIds[i];
      const info = videosMap.get(videoId);
      
      videos.push({
        videoId,
        title: info?.title || `${query} Tutorial ${i + 1}`,
        description: `Learn about ${query} with this tutorial video.`,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        channelTitle: info?.channel || 'YouTube Channel',
      });
    }

    return videos;
  } catch (error) {
    console.error('YouTube scraping error:', error);
    return null;
  }
}

// Extract video duration from YouTube video page
async function getVideoDuration(videoId: string): Promise<string | null> {
  try {
    const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    if (!response.ok) return null;

    const html = await response.text();

    // Try to extract duration from various locations in YouTube HTML
    // Pattern 1: "duration":"3661" (in seconds)
    const durationMatch = html.match(/"duration":"(\d+)"/);
    if (durationMatch) {
      const seconds = parseInt(durationMatch[1]);
      return formatDuration(seconds);
    }

    // Pattern 2: Look for duration in initial data
    const initialDataMatch = html.match(/"videoDetails":\{[^}]*?"lengthSeconds":"(\d+)"/);
    if (initialDataMatch) {
      const seconds = parseInt(initialDataMatch[1]);
      return formatDuration(seconds);
    }

    return null;
  } catch (error) {
    console.error('Error extracting video duration:', error);
    return null;
  }
}

// Convert seconds to readable duration format
function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

export async function POST(request: NextRequest) {
  try {
    const { query, maxResults = 3, sortBy = 'viewCount', isOneShot = false } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // If searching for one-shot comprehensive courses, use curated long-form videos
    if (isOneShot) {
      const oneShotVideo = await findOneShotCourseVideo(query);
      return NextResponse.json({
        videos: [oneShotVideo]
      });
    }

    // Preferred path: YouTube Data API with relevance + actual view counts
    if (sortBy === 'viewCount' || sortBy === 'relevance') {
      const apiVideos = await fetchMostViewedByTopicFromApi(query, maxResults);
      if (apiVideos && apiVideos.length > 0) {
        return NextResponse.json({ videos: apiVideos });
      }
    }

    // Fallback: Try scraping YouTube search with sorting
    console.log('Using YouTube scraping fallback for:', query);
    const normalizedSortBy: 'relevance' | 'viewCount' | 'rating' =
      sortBy === 'relevance' || sortBy === 'rating' ? sortBy : 'viewCount';
    const scrapedVideos = await scrapeYouTubeSearch(query, maxResults, normalizedSortBy);
    
    if (scrapedVideos && scrapedVideos.length > 0) {
      return NextResponse.json({ videos: scrapedVideos });
    }

    // Final fallback: Use curated educational video IDs based on topic
    console.log('Using curated fallback videos for:', query);
    return NextResponse.json({
      videos: getCuratedVideos(query, maxResults)
    });

  } catch (error) {
    console.error('YouTube search error:', error);
    return NextResponse.json({
      videos: getCuratedVideos('programming', 2)
    });
  }
}

// Dynamically search for one-shot comprehensive course videos
async function findOneShotCourseVideo(query: string) {
  try {
    // First try curated videos if available
    const curatedVideo = getOneShotCourseVideos(query);
    if (curatedVideo) {
      const duration = await getVideoDuration(curatedVideo.videoId);
      return {
        videoId: curatedVideo.videoId,
        title: curatedVideo.title,
        description: `Comprehensive complete course on ${query}`,
        thumbnail: `https://i.ytimg.com/vi/${curatedVideo.videoId}/mqdefault.jpg`,
        channelTitle: curatedVideo.channelTitle,
        duration: duration || 'Full Course',
      };
    }
  } catch {
    console.log('Curated video lookup failed, trying dynamic search for:', query);
  }

  // Dynamic search: Look for comprehensive courses with specific keywords
  try {
    const searchQueries = [
      `${query} complete course full tutorial`,
      `${query} full course from beginner to advanced`,
      `${query} comprehensive tutorial`,
      `${query} full tutorial course`,
    ];

    for (const searchQuery of searchQueries) {
      const scrapedVideos = await scrapeYouTubeSearch(searchQuery, 10, 'viewCount');
      
      if (scrapedVideos && scrapedVideos.length > 0) {
        // Return the first result (highest viewed comprehensive course)
        const video = scrapedVideos[0];
        const duration = await getVideoDuration(video.videoId);
        return {
          videoId: video.videoId,
          title: video.title,
          description: `Comprehensive complete course on ${query}`,
          thumbnail: video.thumbnail,
          channelTitle: video.channelTitle,
          duration: duration || 'Full Course',
        };
      }
    }
  } catch (error) {
    console.error('Dynamic one-shot search failed:', error);
  }

  // Fallback: Generic comprehensive course
  return {
    videoId: 'rfscVS0vtbw',
    title: `Complete ${query} Course - Full Tutorial`,
    description: `Comprehensive complete course on ${query}`,
    thumbnail: 'https://i.ytimg.com/vi/rfscVS0vtbw/mqdefault.jpg',
    channelTitle: 'freeCodeCamp.org',
    duration: '11h',
  };
}

// Curated educational videos for common programming topics
function getOneShotCourseVideos(query: string) {
  const queryLower = query.toLowerCase();
  
  // Map of topics to comprehensive, long-form tutorial videos (one-shot courses)
  const oneShotVideos: Record<string, {videoId: string, title: string, channelTitle: string}> = {
    'python': { videoId: 'rfscVS0vtbw', title: 'Learn Python - Full Course for Beginners [11 Hours]', channelTitle: 'freeCodeCamp.org' },
    'javascript': { videoId: 'PkZNo7MFNFg', title: 'The Complete JavaScript Course 2024 [Full Course]', channelTitle: 'freeCodeCamp.org' },
    'c++': { videoId: 'vLnPwxZdW4Y', title: 'C++ Tutorial for Beginners - Full Course [31 Hours]', channelTitle: 'freeCodeCamp.org' },
    'java': { videoId: 'xk4_1vDrzzo', title: 'Java Tutorial for Beginners [Full Course]', channelTitle: 'Programming with Mosh' },
    'react': { videoId: 'bMknfKXIFA8', title: 'React Course - Beginner to Advanced [14+ Hours]', channelTitle: 'freeCodeCamp.org' },
    'node': { videoId: 'zb3Qk8SG5Ms', title: 'Node.js & Express Tutorial [Full Course]', channelTitle: 'freeCodeCamp.org' },
    'data structure': { videoId: '8hly31xKli0', title: 'Data Structures - Full Course [14+ Hours]', channelTitle: 'freeCodeCamp.org' },
    'algorithm': { videoId: 'kRV_FF0Go6w', title: 'Algorithms Course - Full Tutorial [7+ Hours]', channelTitle: 'freeCodeCamp.org' },
    'html': { videoId: 'UB3IbeUkPCI', title: 'HTML Tutorial - Full Course [9+ Hours]', channelTitle: 'freeCodeCamp.org' },
    'css': { videoId: 'OXGznpKZ_sA', title: 'CSS Tutorial - Full Course [11+ Hours]', channelTitle: 'freeCodeCamp.org' },
    'typescript': { videoId: 'BwuLxPH8Its', title: 'TypeScript Tutorial - Full Course [5+ Hours]', channelTitle: 'freeCodeCamp.org' },
  };

  // Find matching comprehensive one-shot videos
  for (const [topic, video] of Object.entries(oneShotVideos)) {
    if (queryLower.includes(topic)) {
      // Return the matching one-shot video
      return video;
    }
  }

  // Default comprehensive course if no specific match
  return { 
    videoId: 'rfscVS0vtbw', 
    title: 'Learn Programming - Full Comprehensive Course [11+ Hours]', 
    channelTitle: 'freeCodeCamp.org' 
  };
}

function getCuratedVideos(query: string, count: number) {
  const queryLower = query.toLowerCase();

  const topicVideos: Record<string, Array<{videoId: string, title: string, channelTitle: string}>> = {
    'artificial intelligence': [
      { videoId: 'JMUxmLyrhSk', title: 'Artificial Intelligence Full Course', channelTitle: 'Edureka' },
      { videoId: 'mJeNghZXtMo', title: 'AI For Everyone - Crash Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'machine learning': [
      { videoId: 'i_LwzRVP7bg', title: 'Machine Learning for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'NWONeJKn6kc', title: 'Machine Learning Full Course', channelTitle: 'Edureka' },
    ],
    'deep learning': [
      { videoId: 'VyWAvY2CF9c', title: 'Deep Learning Crash Course for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'aircAruvnKk', title: 'But what is a neural network?', channelTitle: '3Blue1Brown' },
    ],
    'neural network': [
      { videoId: 'aircAruvnKk', title: 'But what is a neural network?', channelTitle: '3Blue1Brown' },
      { videoId: 'GvQwE2OhL8I', title: 'Neural Networks Explained', channelTitle: 'Computerphile' },
    ],
    'natural language': [
      { videoId: 'fOvTtapxa9c', title: 'Natural Language Processing Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'n25JjoixM3I', title: 'NLP Tutorial for Beginners', channelTitle: 'Krish Naik' },
    ],
    'computer vision': [
      { videoId: 'oXlwWbU8l2o', title: 'OpenCV Course - Full Tutorial with Python', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'tPYj3fFJGjk', title: 'Computer Vision Crash Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'reinforcement learning': [
      { videoId: 'nIgIv4IfJ6s', title: 'Reinforcement Learning in 3 Hours', channelTitle: 'Nicholas Renotte' },
      { videoId: 'ELE2_Mftqoc', title: 'Reinforcement Learning Explained', channelTitle: 'Computerphile' },
    ],
    'knowledge representation': [
      { videoId: 'JMUxmLyrhSk', title: 'AI Knowledge Representation', channelTitle: 'Edureka' },
      { videoId: 'kWmX3pd1f10', title: 'Knowledge Representation and Reasoning', channelTitle: 'MIT OpenCourseWare' },
    ],
    'search': [
      { videoId: 'oDqjPvD1T1Y', title: 'Search Algorithms - BFS and DFS', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'PMMc4VsIacU', title: 'A* Search Algorithm', channelTitle: 'freeCodeCamp.org' },
    ],
    'heuristic': [
      { videoId: 'PMMc4VsIacU', title: 'A* Search Algorithm with Heuristics', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'oDqjPvD1T1Y', title: 'Heuristic and Informed Search', channelTitle: 'CS Dojo' },
    ],
    'planning': [
      { videoId: 'JMUxmLyrhSk', title: 'AI Planning and Decision Making', channelTitle: 'Edureka' },
      { videoId: 'mJeNghZXtMo', title: 'AI Planning - Full Overview', channelTitle: 'freeCodeCamp.org' },
    ],
    'data structure': [
      { videoId: '8hly31xKli0', title: 'Data Structures Easy to Advanced Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'RBSGKlAvoiM', title: 'Data Structures Full Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'algorithm': [
      { videoId: 'kRV_FF0Go6w', title: 'Algorithms Course - Full Tutorial', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'BBpAmxU_NQo', title: 'Introduction to Algorithms', channelTitle: 'MIT OpenCourseWare' },
    ],
    'sorting': [
      { videoId: 'HtSuA80QTyo', title: 'Sorting Algorithms Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'pkkFqlG0Cf4', title: 'Quick Sort in 4 Minutes', channelTitle: 'Michael Sambol' },
    ],
    'graph': [
      { videoId: 'tWVWeAqZ0WU', title: 'Graph Algorithms for Technical Interviews', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'bSZ57h7GGmw', title: 'Graph Theory Tutorial', channelTitle: 'freeCodeCamp.org' },
    ],
    'dynamic programming': [
      { videoId: 'oBt53YbR9Kk', title: 'Dynamic Programming - Learn to Solve Problems', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'vYquumk4nXE', title: 'Dynamic Programming Tutorial', channelTitle: 'Back To Back SWE' },
    ],
    'database': [
      { videoId: 'HXV3zeQKqGY', title: 'Database Design Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'ztHopE5Wnpc', title: 'DBMS Full Course', channelTitle: 'Edureka' },
    ],
    'sql': [
      { videoId: 'HXV3zeQKqGY', title: 'SQL Tutorial - Full Database Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: '27axs9dO7AE', title: 'Learn SQL in 1 Hour', channelTitle: 'Programming with Mosh' },
    ],
    'operating system': [
      { videoId: '26QPDBe-NB8', title: 'Operating Systems Full Course', channelTitle: 'Neso Academy' },
      { videoId: 'vBURTt97EkA', title: 'Operating System Concepts', channelTitle: 'freeCodeCamp.org' },
    ],
    'network': [
      { videoId: 'qiQR5rTSshw', title: 'Computer Networking Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'IPvYjXCsTg8', title: 'Computer Networks - Full Course', channelTitle: 'Neso Academy' },
    ],
    'software engineering': [
      { videoId: 'O753uuutqH8', title: 'Software Engineering Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'HBslDbell8A', title: 'Software Development Life Cycle', channelTitle: 'Edureka' },
    ],
    'object oriented': [
      { videoId: 'SiBw7os-_zI', title: 'Object-Oriented Programming Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'pTB0EiLXUC8', title: 'OOP Concepts in Java', channelTitle: 'Programming with Mosh' },
    ],
    'design pattern': [
      { videoId: 'tv-_1er1mWI', title: 'Design Patterns Tutorial', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'NU_1StN5Tkk', title: 'Design Patterns Explained', channelTitle: 'Fireship' },
    ],
    'automata': [
      { videoId: 'Qa6csfkKeNs', title: 'Theory of Automata and Formal Languages', channelTitle: 'Neso Academy' },
      { videoId: 'HyUK5RAJg1c', title: 'Theory of Computation Full Course', channelTitle: 'Neso Academy' },
    ],
    'compiler': [
      { videoId: 'vcSijrRsrY0', title: 'Compilers - Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'vdzZRN2KWRA', title: 'Compiler Design Tutorial', channelTitle: 'Neso Academy' },
    ],
    'computer architecture': [
      { videoId: 'zLP_X4wyHbY', title: 'Computer Organization and Architecture', channelTitle: 'Neso Academy' },
      { videoId: 'HjneAhCy2N4', title: 'Computer Architecture - Full Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'digital': [
      { videoId: 'FZGugFqdr60', title: 'Digital Logic Design Full Course', channelTitle: 'Neso Academy' },
      { videoId: 'HjneAhCy2N4', title: 'Digital Systems and Computer Architecture', channelTitle: 'freeCodeCamp.org' },
    ],
    'linear algebra': [
      { videoId: 'fNk_zzaMoSs', title: 'Essence of Linear Algebra', channelTitle: '3Blue1Brown' },
      { videoId: 'kjBOesZCoqc', title: 'Linear Algebra Full Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'statistics': [
      { videoId: 'xxpc-HPKN28', title: 'Statistics Full Course for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'tcusIOfI_GM', title: 'Statistics for Data Science', channelTitle: 'Edureka' },
    ],
    'probability': [
      { videoId: 'uzkc-qNVoOk', title: 'Probability - Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'SkidyDQuupA', title: 'Probability Tutorial', channelTitle: 'The Organic Chemistry Tutor' },
    ],
    'calculus': [
      { videoId: 'WUvTyaaNkzM', title: 'The Essence of Calculus', channelTitle: '3Blue1Brown' },
      { videoId: 'riXcZT2ICjA', title: 'Calculus 1 - Full College Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'security': [
      { videoId: 'inWWhr5tnEA', title: 'Cyber Security Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'hXSFdwIOfnE', title: 'Cybersecurity Crash Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'cryptography': [
      { videoId: 'AQDCe585Lnc', title: 'Cryptography Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'o9pT9cWzbnI', title: 'Encryption and Cryptography', channelTitle: 'Computerphile' },
    ],
    'pointer': [
      { videoId: 'zuegQmMdy8M', title: 'Pointers in C / C++ [Full Course]', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'DTxHyVn0ODg', title: 'C++ Pointers - Finally Understand Pointers', channelTitle: 'The Cherno' },
    ],
    'c++': [
      { videoId: 'vLnPwxZdW4Y', title: 'C++ Tutorial for Beginners - Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'GQp1zzTwrIg', title: 'C++ Programming Course', channelTitle: 'freeCodeCamp.org' },
    ],
    'java': [
      { videoId: 'xk4_1vDrzzo', title: 'Java Tutorial for Beginners', channelTitle: 'Programming with Mosh' },
      { videoId: 'A74TOX803D0', title: 'Java Full Course for Beginners', channelTitle: 'freeCodeCamp.org' },
    ],
    'python': [
      { videoId: 'rfscVS0vtbw', title: 'Learn Python - Full Course for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: '_uQrJ0TkZlc', title: 'Python Tutorial for Beginners', channelTitle: 'Programming with Mosh' },
    ],
    'javascript': [
      { videoId: 'PkZNo7MFNFg', title: 'Learn JavaScript - Full Course for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'W6NZfCO5SIk', title: 'JavaScript Tutorial for Beginners', channelTitle: 'Programming with Mosh' },
    ],
    'typescript': [
      { videoId: 'BwuLxPH8Its', title: 'TypeScript Full Course for Beginners', channelTitle: 'Dave Gray' },
      { videoId: 'd56mG7DezGs', title: 'TypeScript Tutorial for Beginners', channelTitle: 'Programming with Mosh' },
    ],
    'react': [
      { videoId: 'bMknfKXIFA8', title: 'React Course - Beginner Tutorial', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'w7ejDZ8SWv8', title: 'React JS Crash Course', channelTitle: 'Traversy Media' },
    ],
    'hook': [
      { videoId: 'TNhaISOUy6Q', title: 'React Hooks Tutorial', channelTitle: 'Academind' },
      { videoId: 'O6P86uwfdR0', title: 'React Hooks Explained', channelTitle: 'Web Dev Simplified' },
    ],
    'async': [
      { videoId: 'vn3tm0quoqE', title: 'JavaScript Promises, Async/Await', channelTitle: 'The Coding Train' },
      { videoId: 'PoRJizFvM7s', title: 'Async JS Crash Course', channelTitle: 'Traversy Media' },
    ],
    'git': [
      { videoId: 'RGOj5yH7evk', title: 'Git and GitHub for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'SWYqp7iY_Tc', title: 'Git & GitHub Crash Course', channelTitle: 'Traversy Media' },
    ],
    'docker': [
      { videoId: 'fqMOX6JJhGo', title: 'Docker Tutorial for Beginners', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'pg19Z8LL06w', title: 'Docker Tutorial for Beginners', channelTitle: 'Programming with Mosh' },
    ],
    'cloud': [
      { videoId: 'M988_fsOSWo', title: 'AWS Cloud Practitioner Full Course', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'mxT233EdY5c', title: 'Cloud Computing Tutorial', channelTitle: 'Edureka' },
    ],
  };

  // Word-boundary matching to avoid "git" matching "digital", "graph" matching "cryptography"
  let matchedVideos: Array<{videoId: string, title: string, channelTitle: string}> = [];

  for (const [topic, videos] of Object.entries(topicVideos)) {
    const escaped = topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wordBoundaryRe = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i');
    if (wordBoundaryRe.test(queryLower)) {
      matchedVideos = [...matchedVideos, ...videos];
    }
  }

  // If no specific match, use general programming videos
  if (matchedVideos.length === 0) {
    matchedVideos = [
      { videoId: 'zOjov-2OZ0E', title: 'Programming Fundamentals', channelTitle: 'freeCodeCamp.org' },
      { videoId: 'rfscVS0vtbw', title: 'Learn Programming - Full Course', channelTitle: 'freeCodeCamp.org' },
    ];
  }

  // Remove duplicates and limit
  const uniqueVideos = matchedVideos.filter((v, i, arr) => 
    arr.findIndex(x => x.videoId === v.videoId) === i
  );

  return uniqueVideos.slice(0, count).map(v => ({
    videoId: v.videoId,
    title: v.title,
    description: `Educational video about ${query}`,
    thumbnail: `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`,
    channelTitle: v.channelTitle,
  }));
}
