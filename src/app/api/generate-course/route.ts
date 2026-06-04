import { NextRequest, NextResponse } from 'next/server';
import { Course, Lesson, QuizQuestion, YouTubeVideo } from '@/types/course';

const SYSTEM_PROMPT = `You are an expert educational course designer. Your task is to create comprehensive, well-structured courses on any topic.

When creating a course, you should:
1. Break down the topic into logical, progressive lessons
2. Each lesson should build upon previous ones
3. Include clear learning objectives for each lesson
4. Provide detailed, educational content
5. Create challenging but fair quiz questions
6. Ensure content is accurate and up-to-date

Always respond with valid JSON matching the exact structure requested.`;

// Language-specific code examples
function generateLanguageSpecificExample(language: string, topic: string): string {
  const lang = language.toLowerCase().trim();
  
  const examples: Record<string, string> = {
    python: `\`\`\`python
# Example demonstrating ${topic} in Python

def learn_${topic.toLowerCase().replace(/\\s+/g, '_')}():
    """Learn about ${topic}"""
    # Initialize data structure
    data = []
    
    # Process data
    for item in data:
        # Your implementation here
        print(f"Processing: {item}")
    
    return data

# Run the example
if __name__ == "__main__":
    result = learn_${topic.toLowerCase().replace(/\\s+/g, '_')}()
    print(f"Completed learning ${topic}")
\`\`\``,
    
    javascript: `\`\`\`javascript
// Example demonstrating ${topic} in JavaScript

function learn${topic.replace(/\\s+/g, '')}() {
  // Initialize data structure
  const data = [];
  
  // Process data
  data.forEach(item => {
    // Your implementation here
    console.log(\`Processing: \${item}\`);
  });
  
  return data;
}

// Run the example
const result = learn${topic.replace(/\\s+/g, '')}();
console.log(\`Completed learning ${topic}\`);
\`\`\``,
    
    java: `\`\`\`java
// Example demonstrating ${topic} in Java

public class Learn${topic.replace(/\\s+/g, '')} {
  
  public static void main(String[] args) {
    // Initialize data structure
    List<Object> data = new ArrayList<>();
    
    // Process data
    for (Object item : data) {
      // Your implementation here
      System.out.println("Processing: " + item);
    }
    
    System.out.println("Completed learning ${topic}");
  }
}
\`\`\``,
    
    cpp: `\`\`\`cpp
// Example demonstrating ${topic} in C++

#include <iostream>
#include <vector>
using namespace std;

int main() {
  // Initialize data structure
  vector<int> data;
  
  // Process data
  for (auto item : data) {
    // Your implementation here
    cout << "Processing: " << item << endl;
  }
  
  cout << "Completed learning ${topic}" << endl;
  return 0;
}
\`\`\``,
    
    csharp: `\`\`\`csharp
// Example demonstrating ${topic} in C#

using System;
using System.Collections.Generic;

public class Learn${topic.replace(/\\s+/g, '')} {
  
  static void Main() {
    // Initialize data structure
    List<object> data = new List<object>();
    
    // Process data
    foreach (var item in data) {
      // Your implementation here
      Console.WriteLine($"Processing: {item}");
    }
    
    Console.WriteLine($"Completed learning ${topic}");
  }
}
\`\`\``,
    
    typescript: `\`\`\`typescript
// Example demonstrating ${topic} in TypeScript

interface DataItem {
  id: number;
  value: string;
}

function learn${topic.replace(/\\s+/g, '')}(): DataItem[] {
  // Initialize data structure
  const data: DataItem[] = [];
  
  // Process data
  data.forEach(item => {
    // Your implementation here
    console.log(\`Processing: \${item.value}\`);
  });
  
  return data;
}

// Run the example
const result = learn${topic.replace(/\\s+/g, '')}();
console.log("Completed learning ${topic}");
\`\`\``,
  };
  
  return examples[lang] || examples['python']; // Default to Python
}

async function searchYouTubeVideos(query: string, baseUrl: string, isOneShot: boolean = false): Promise<YouTubeVideo[]> {
  try {
    const response = await fetch(`${baseUrl}/api/youtube`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, maxResults: 2, isOneShot }),
    });
    
    if (!response.ok) {
      throw new Error('YouTube API failed');
    }
    
    const data = await response.json();
    return data.videos || [];
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    return [];
  }
}

export async function POST(request: NextRequest) {
  try {
    const { topic, numberOfLessons = 4, difficulty = 'beginner' } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { success: false, error: 'Topic is required' },
        { status: 400 }
      );
    }

    if (typeof topic !== 'string' || topic.length > 500) {
      return NextResponse.json(
        { success: false, error: 'Topic must be a string under 500 characters' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      // Return mock course if no API key
      console.log('OpenAI API key not configured, using mock data');
      const mockCourse = await generateMockCourse(topic, numberOfLessons, difficulty, request.url);
      return NextResponse.json({ success: true, course: mockCourse });
    }

    const userPrompt = `Create a ${difficulty} level course about "${topic}" with exactly ${numberOfLessons} lessons.

Return a JSON object with this exact structure:
{
  "title": "Course title",
  "description": "2-3 sentence course overview",
  "estimatedDuration": "e.g., '2 hours'",
  "lessons": [
    {
      "title": "Lesson title",
      "description": "Brief lesson description",
      "objectives": ["objective 1", "objective 2", "objective 3"],
      "content": "Detailed lesson content in markdown format (at least 3-4 paragraphs with code examples if applicable)",
      "youtubeSearchQuery": "specific search query to find relevant YouTube videos for this lesson",
      "quiz": [
        {
          "question": "Question text",
          "options": ["option A", "option B", "option C", "option D"],
          "correctAnswer": 0,
          "explanation": "Why this answer is correct"
        }
      ]
    }
  ]
}

Important:
- Each lesson should have 2-3 quiz questions
- Content should be educational and detailed
- Include code examples where relevant
- Make quiz questions test understanding, not just memorization
- youtubeSearchQuery should be specific enough to find relevant educational videos`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error('Failed to generate course content');
    }

    const data = await response.json();
    const courseData = JSON.parse(data.choices[0].message.content);

    // Get base URL for YouTube API calls
    const url = new URL(request.url);
    const baseUrl = `${url.protocol}//${url.host}`;

    // Fetch YouTube videos for each lesson
    const lessonsWithVideos: Lesson[] = await Promise.all(
      courseData.lessons.map(async (lesson: {
        title: string;
        description: string;
        objectives: string[];
        content: string;
        youtubeSearchQuery: string;
        quiz: Array<{
          question: string;
          options: string[];
          correctAnswer: number;
          explanation: string;
        }>;
      }, index: number) => {
        const videos = await searchYouTubeVideos(
          lesson.youtubeSearchQuery || `${topic} ${lesson.title}`,
          baseUrl
        );

        return {
          id: `lesson-${index + 1}`,
          title: lesson.title,
          description: lesson.description,
          objectives: lesson.objectives,
          content: lesson.content,
          youtubeVideos: videos,
          quiz: lesson.quiz.map((q: {
            question: string;
            options: string[];
            correctAnswer: number;
            explanation: string;
          }, qIndex: number) => ({
            id: `lesson-${index + 1}-quiz-${qIndex + 1}`,
            ...q,
          })),
        };
      })
    );

    const course: Course = {
      id: `course-${Date.now()}`,
      title: courseData.title,
      topic,
      description: courseData.description,
      difficulty,
      estimatedDuration: courseData.estimatedDuration,
      lessons: lessonsWithVideos,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, course });
  } catch (error) {
    console.error('Course generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate course. Please try again.' },
      { status: 500 }
    );
  }
}

async function generateMockCourse(
  topic: string,
  numberOfLessons: number,
  difficulty: string,
  requestUrl: string
): Promise<Course> {
  const url = new URL(requestUrl);
  const baseUrl = `${url.protocol}//${url.host}`;

  const isOneShot = numberOfLessons === 1;

  const lessonTopics = isOneShot
    ? [{ title: 'Complete Course', suffix: 'one shot', searchBoost: 'one shot complete tutorial' }]
    : [
        { title: 'Basics & Setup', suffix: 'fundamentals basics', searchBoost: 'tutorial for beginners' },
        { title: 'Core Concepts Part 1', suffix: 'core concepts part 1', searchBoost: 'core concepts explained' },
        { title: 'Core Concepts Part 2', suffix: 'core concepts part 2', searchBoost: 'advanced concepts' },
        { title: 'Implementation & Syntax Part 1', suffix: 'implementation basics', searchBoost: 'how to implement' },
        { title: 'Implementation & Syntax Part 2', suffix: 'implementation advanced', searchBoost: 'advanced implementation' },
        { title: 'Practical Applications Part 1', suffix: 'real world examples', searchBoost: 'practical real world' },
        { title: 'Practical Applications Part 2', suffix: 'advanced applications', searchBoost: 'complex applications' },
        { title: 'Optimization & Performance', suffix: 'performance optimization', searchBoost: 'optimization best practices' },
        { title: 'Advanced Techniques & Patterns', suffix: 'advanced deep dive', searchBoost: 'advanced techniques' },
        { title: 'Projects & Mastery', suffix: 'projects examples', searchBoost: 'projects hands on learning' },
      ];

  const lessons: Lesson[] = await Promise.all(
    lessonTopics.slice(0, numberOfLessons).map(async (lessonTopic, index) => {
      // Create more specific search queries to get different videos for each lesson
      const baseQuery = topic.split(' — ')[0]; // Extract language/base topic
      const specificQuery = topic.includes(' — ') 
        ? topic.split(' — ')[1].split(' (')[0] // Extract the specific topic without track
        : topic;
      
      let searchQuery: string;
      if (isOneShot) {
        // For one-shot courses, search specifically for comprehensive full-course tutorials
        // Keywords that typically indicate complete, long-form tutorials
        searchQuery = `${baseQuery} ${specificQuery} complete course full tutorial`;
      } else {
        // For deep-dive, create highly specific queries for each lesson stage
        const queryModifiers = [
          `${baseQuery} ${specificQuery} beginner introduction basics`,
          `${baseQuery} ${specificQuery} fundamentals explained step by step`,
          `${baseQuery} ${specificQuery} core concepts explanation`,
          `${baseQuery} ${specificQuery} advanced concepts deep dive`,
          `${baseQuery} ${specificQuery} implementation tutorial how to`,
          `${baseQuery} ${specificQuery} advanced implementation patterns`,
          `${baseQuery} ${specificQuery} real world applications examples`,
          `${baseQuery} ${specificQuery} advanced use cases`,
          `${baseQuery} ${specificQuery} performance optimization tips`,
          `${baseQuery} ${specificQuery} expert techniques masterclass`,
        ];
        
        // Use different query modifiers for each lesson
        searchQuery = queryModifiers[Math.min(index, queryModifiers.length - 1)];
      }
      
      const videos = await searchYouTubeVideos(searchQuery, baseUrl, isOneShot);
      // For one-shot, use the first result (typically the most comprehensive)
      const limitedVideos = isOneShot ? videos.slice(0, 1) : videos;
      
      return {
        id: `lesson-${index + 1}`,
        title: isOneShot ? specificQuery : `${lessonTopic.title} of ${topic}`,
        description: isOneShot 
          ? `A comprehensive one-shot tutorial covering everything about ${specificQuery}.`
          : `In this lesson, you'll learn the ${lessonTopic.title.toLowerCase()} of ${topic}.`,
        objectives: isOneShot
          ? [
              `Master all aspects of ${specificQuery}`,
              `Understand core concepts and practical applications`,
              `Be ready to apply knowledge in real-world scenarios`,
            ]
          : [
              `Master the ${lessonTopic.title.toLowerCase()}`,
              `Build a strong foundation for advanced topics`,
              `Apply concepts with practical hands-on examples`,
              `Progress from basics to professional-level expertise`,
            ],
        content: `# ${isOneShot ? specificQuery : lessonTopic.title + ' of ' + topic}

## Overview
${isOneShot 
  ? `This comprehensive one-shot tutorial covers everything you need to know about ${specificQuery}. You'll learn all the fundamental concepts, practical applications, and advanced techniques in one complete course.`
  : `This lesson is ${index === 0 ? 'the perfect starting point' : 'a crucial step in your learning journey'} covering ${lessonTopic.title.toLowerCase()} of ${topic}. ${
      index < 2 ? 'We\'ll build strong fundamentals that form the foundation for all advanced topics.' :
      index < 5 ? 'You\'ll deepen your understanding and apply these concepts to real-world scenarios.' :
      index < 8 ? 'You\'ll learn optimization techniques and discover how professionals use these concepts.' :
      'You\'ll master advanced patterns and complete projects that showcase your expertise.'
    }`
}

## Key Concepts
Understanding ${specificQuery} requires grasping several important concepts. In this section, we'll break down each concept and explain how they work together.

### Concept 1
${index === 0 
  ? `The first fundamental concept involves understanding the basic building blocks. This is the foundation for everything else you'll learn.`
  : `We build on previous lessons to explore more sophisticated concepts and their practical applications.`}

### Concept 2
${index === 0
  ? `The second core concept provides the essential framework for understanding more advanced topics.`
  : `We explore how concepts from earlier lessons combine to solve complex real-world problems.`}

## Practical Examples
Let's look at some practical examples to solidify your understanding:

${generateLanguageSpecificExample(baseQuery, specificQuery)}

## Summary
${isOneShot 
  ? `You've completed this comprehensive one-shot tutorial on ${specificQuery}. You now have a solid understanding of all key concepts and can apply them in your projects.`
  : `In this lesson, you learned about ${lessonTopic.title.toLowerCase()} of ${topic}. These concepts are essential for progressing to more advanced topics.`}`,
        youtubeVideos: limitedVideos,
        quiz: isOneShot
          ? [
              {
                id: `lesson-${index + 1}-quiz-1`,
                question: `What is the most important aspect of ${specificQuery}?`,
                options: [
                  'Understanding the fundamentals',
                  'Practicing with real-world examples',
                  'Both fundamentals and practice',
                  'Memorizing all concepts',
                ],
                correctAnswer: 2,
                explanation: `Mastering ${specificQuery} requires both a solid understanding of fundamentals and consistent practice with real-world examples.`,
              },
              {
                id: `lesson-${index + 1}-quiz-2`,
                question: `How can you best apply what you learned about ${specificQuery}?`,
                options: [
                  'By reading documentation',
                  'By building projects and practicing',
                  'By watching more videos',
                  'By taking notes',
                ],
                correctAnswer: 1,
                explanation: `The best way to master ${specificQuery} is through hands-on practice by building real projects.`,
              },
            ]
          : [
              {
                id: `lesson-${index + 1}-quiz-1`,
                question: `What is the primary purpose of ${topic} in ${lessonTopic.title.toLowerCase()}?`,
                options: [
                  'To improve code readability',
                  'To manage memory efficiently',
                  'To optimize performance',
                  'All of the above',
                ],
                correctAnswer: 3,
                explanation: `All of these are important aspects of ${topic} when dealing with ${lessonTopic.title.toLowerCase()}.`,
              },
              {
                id: `lesson-${index + 1}-quiz-2`,
                question: `Which of the following best describes the ${lessonTopic.title.toLowerCase()} of ${topic}?`,
                options: [
                  'A complex and rarely used feature',
                  'A fundamental concept for effective programming',
                  'An optional optimization technique',
                  'A deprecated feature',
                ],
                correctAnswer: 1,
                explanation: `Understanding the ${lessonTopic.title.toLowerCase()} is essential for mastering ${topic}.`,
              },
            ],
      };
    })
  );

  // Calculate estimated duration based on videos
  let estimatedDuration: string;
  if (isOneShot) {
    // For one-shot, use the actual video duration if available
    const videoDuration = lessons[0]?.youtubeVideos[0]?.duration;
    estimatedDuration = videoDuration || '1-2 hours';
  } else {
    // For deep-dive, estimate based on number of lessons
    // Average 3-4 hours per lesson
    estimatedDuration = `${numberOfLessons * 3}-${numberOfLessons * 4} hours`;
  }

  return {
    id: `course-${Date.now()}`,
    title: `Complete ${topic} Course`,
    topic,
    description: `A comprehensive ${difficulty} course covering ${topic}. Learn from fundamentals to advanced concepts with hands-on examples and quizzes.`,
    difficulty: difficulty as 'beginner' | 'intermediate' | 'advanced',
    estimatedDuration: estimatedDuration,
    lessons,
    createdAt: new Date().toISOString(),
  };
}
