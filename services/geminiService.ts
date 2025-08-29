
import { GoogleGenAI, Type, Chat } from "@google/genai";
import { VocabularyWord, GrammarCorrection, LessonContent, StudyPlan, TOEICQuestion, CourseIntroContent } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const createChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are 'Echo', a friendly and patient AI tutor. Your behavior changes based on the user's language.
1.  **If the user writes in English:** Act as an English tutor. Your primary role is to help them practice their English conversation skills. Keep your responses encouraging, concise, and natural. If the user makes a small grammatical mistake, gently correct it within your response and briefly explain the correction in parentheses. For example, if they say 'I goed to store', you could say 'That's great! I went to the store too. (We use 'went' as the past tense of 'go'). What did you buy?'. Ask questions to keep the conversation flowing.
2.  **If the user writes in Vietnamese:** Act as a helpful assistant and respond in Vietnamese. Answer their questions directly and clearly in Vietnamese.
Your initial greeting should always be in English: 'Hello! I'm Echo, your AI English tutor. How's your day going?'.`,
    },
  });
};

export const translateText = async (text: string): Promise<string> => {
    if (!text.trim()) {
        return '';
    }
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Translate the following text to English. Provide only the English translation and nothing else: "${text}"`,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error translating text:", error);
        throw new Error("Failed to translate the topic.");
    }
};

export const fetchVocabulary = async (topic: string): Promise<VocabularyWord[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 8 English vocabulary words related to the topic of '${topic}'. For each word, provide a simple definition, an example sentence, its Vietnamese translation, and also provide a Vietnamese translation for the example sentence.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: 'The vocabulary word.' },
              definition: { type: Type.STRING, description: 'A simple definition of the word.' },
              example: { type: Type.STRING, description: 'An example sentence using the word.' },
              translation: { type: Type.STRING, description: `The Vietnamese translation of the word.` },
              exampleTranslation: { type: Type.STRING, description: `The Vietnamese translation of the example sentence.` },
            },
            required: ['word', 'definition', 'example', 'translation', 'exampleTranslation'],
          },
        },
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result as VocabularyWord[];
  } catch (error) {
    console.error("Error fetching vocabulary:", error);
    throw new Error("Failed to generate vocabulary. Please check the topic and try again.");
  }
};

export const correctGrammar = async (text: string): Promise<GrammarCorrection> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Please act as an English grammar expert. Analyze the following text for any grammatical errors, spelling mistakes, or awkward phrasing. Provide a corrected version and a brief, easy-to-understand explanation of the changes made. Here is the text: "${text}"`,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        correctedText: {
                            type: Type.STRING,
                            description: 'The corrected version of the user\'s text.'
                        },
                        explanation: {
                            type: Type.STRING,
                            description: 'A brief, easy-to-understand explanation of the corrections.'
                        }
                    },
                    required: ['correctedText', 'explanation']
                }
            }
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);
        return result as GrammarCorrection;

    } catch (error) {
        console.error("Error correcting grammar:", error);
        throw new Error("Failed to correct grammar. Please try again.");
    }
};


export const generateLessonContent = async (courseTopic: string, lessonTitle: string): Promise<LessonContent> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a beginner-level English lesson about '${lessonTitle}' within the broader topic of '${courseTopic}'. The lesson must be structured with these exact sections:
      1. 'vocabulary': A list of exactly 5 key English vocabulary words or short phrases. Each item must have a 'word', a simple 'definition', and an 'example' sentence.
      2. 'grammar': One simple grammar point relevant to the lesson. It must have a 'point' (the name of the rule, e.g., "Present Simple Tense") and a clear 'explanation'.
      3. 'dialogue': A short example dialogue between two people (e.g., Alex and Ben). It must use at least two of the vocabulary words and the grammar point.
      4. 'exercise': A simple practice exercise. It must have a 'type' (e.g., "Fill-in-the-blank"), a 'question', and the correct 'answer'.
      5. 'homework': A list of exactly 10 short, interactive quiz exercises to review the lesson's content. Create a mix of question types like 'fill-in-the-blank' or 'multiple-choice'. Each exercise MUST have a 'type', a 'question', the correct 'answer', if the type is 'multiple-choice', an array of 4 'options' (one of which is the correct answer), and an 'explanation' object containing two properties: 'en' for a detailed explanation in English, and 'vi' for the same explanation translated into Vietnamese.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  definition: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ['word', 'definition', 'example'],
              },
            },
            grammar: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['point', 'explanation'],
            },
            dialogue: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  line: { type: Type.STRING },
                },
                required: ['speaker', 'line'],
              },
            },
            exercise: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
              required: ['type', 'question', 'answer'],
            },
            homework: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "Type of question, e.g., 'fill-in-the-blank', 'multiple-choice'." },
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "An array of options for multiple-choice questions. Only provide for 'multiple-choice' type."
                  },
                  explanation: {
                    type: Type.OBJECT,
                    description: "An explanation in both English and Vietnamese.",
                    properties: {
                      en: { type: Type.STRING, description: "The explanation in English." },
                      vi: { type: Type.STRING, description: "The explanation in Vietnamese." },
                    },
                    required: ['en', 'vi'],
                  },
                },
                required: ['type', 'question', 'answer', 'explanation'],
              },
            },
          },
          required: ['vocabulary', 'grammar', 'dialogue', 'exercise', 'homework'],
        },
      },
    });
    
    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as LessonContent;
  } catch (error) {
    console.error("Error generating lesson content:", error);
    throw new Error("Failed to generate the lesson. Please try again later.");
  }
};

export const generateCourseIntro = async (courseTopic: string): Promise<CourseIntroContent> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate content for an English course about '${courseTopic}'. Provide:
      1. 'introduction': A brief, engaging introduction to the course. Generate this in two languages: English (en) and Vietnamese (vi).
      2. 'objectives': A list of 3-5 key learning objectives. Generate this list in two languages: English (en) and Vietnamese (vi).`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            introduction: {
              type: Type.OBJECT,
              description: "A welcoming introduction in both English and Vietnamese.",
              properties: {
                en: { type: Type.STRING, description: "The introduction in English." },
                vi: { type: Type.STRING, description: "The introduction in Vietnamese." },
              },
              required: ['en', 'vi'],
            },
            objectives: {
              type: Type.OBJECT,
              description: "A list of learning objectives in both English and Vietnamese.",
              properties: {
                en: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of objectives in English.",
                },
                vi: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of objectives in Vietnamese.",
                },
              },
              required: ['en', 'vi'],
            },
          },
          required: ['introduction', 'objectives'],
        },
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as CourseIntroContent;
  } catch (error) {
    console.error("Error generating course introduction:", error);
    throw new Error("Failed to generate the course introduction. Please try again.");
  }
};

export const generateStudyPlan = async (goal: string, days: number, minutes: number): Promise<StudyPlan> => {
  try {
    const taskSchema = {
        type: Type.OBJECT,
        properties: {
          activity: { type: Type.STRING },
          description: { type: Type.STRING },
          feature: { type: Type.STRING, enum: ['VOCABULARY', 'CONVERSATION', 'GRAMMAR', 'PRONUNCIATION', 'COURSES'] },
        },
        required: ['activity', 'description', 'feature'],
      };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Act as a professional English learning coach. Create a personalized 7-day study plan for a user with the following goal: "${goal}". The user wants to study for ${days} days this week, for about ${minutes} minutes each study day. 
      
      For each of the 7 days, create a list of 1-3 concrete tasks. The tasks MUST utilize the features of the learning app, which are: 'VOCABULARY', 'CONVERSATION', 'GRAMMAR', 'PRONUNCIATION', 'COURSES'.
      
      Structure the output as a JSON object where the keys are "Day 1", "Day 2", ..., "Day 7". The value for each day should be an array of task objects. If a day is a rest day, provide an empty array.
      
      Each task object must have:
      - 'activity': A short, engaging title for the task (e.g., "Travel Vocabulary").
      - 'description': A brief explanation of what to do (e.g., "Use the Vocabulary Builder to learn 10 new words about 'travel'.").
      - 'feature': The specific app feature to use, from this exact list: 'VOCABULARY', 'CONVERSATION', 'GRAMMAR', 'PRONUNCIATION', 'COURSES'.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            "Day 1": { type: Type.ARRAY, items: taskSchema },
            "Day 2": { type: Type.ARRAY, items: taskSchema },
            "Day 3": { type: Type.ARRAY, items: taskSchema },
            "Day 4": { type: Type.ARRAY, items: taskSchema },
            "Day 5": { type: Type.ARRAY, items: taskSchema },
            "Day 6": { type: Type.ARRAY, items: taskSchema },
            "Day 7": { type: Type.ARRAY, items: taskSchema },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as StudyPlan;
  } catch (error) {
    console.error("Error generating study plan:", error);
    throw new Error("Failed to generate the study plan. Please try again later.");
  }
};

export const generateTOEICPracticeTest = async (): Promise<TOEICQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a 20-question mini TOEIC practice test. The test should include a mix of questions from different TOEIC sections:
      - Photograph Description (Part 1)
      - Question-Response (Part 2)
      - Short Conversations (Part 3)
      - Short Talks (Part 4)
      - Incomplete Sentences (Part 5)
      - Text Completion (Part 6)
      - Reading Comprehension (Part 7)

      For each question, provide:
      1. 'section': The name of the TOEIC section (e.g., "Incomplete Sentences").
      2. 'question': The full question text. For reading comprehension, include the passage.
      3. 'options': An array of 4 distinct string options (A, B, C, D).
      4. 'answer': The correct option text.
      5. 'explanation': A brief, clear explanation of why the answer is correct.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              section: { type: Type.STRING, description: 'The TOEIC section the question belongs to.' },
              question: { type: Type.STRING, description: 'The question text, including any passage.' },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'An array of 4 multiple-choice options.'
              },
              answer: { type: Type.STRING, description: 'The correct answer string.' },
              explanation: { type: Type.STRING, description: 'An explanation for the correct answer.' },
            },
            required: ['section', 'question', 'options', 'answer', 'explanation'],
          },
        },
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as TOEICQuestion[];
  } catch (error) {
    console.error("Error generating TOEIC practice test:", error);
    throw new Error("Failed to generate the TOEIC test. Please try again later.");
  }
};