import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Category } from '@/lib/types';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    if (!description) {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      console.warn('GEMINI_API_KEY is missing. Using fallback categorizer.');
      return NextResponse.json({ category: 'other' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
      You are an expense categorizer.
      Categorize the following expense description into EXACTLY ONE of these categories:
      food, travel, rent, entertainment, shopping, utilities, health, other.

      Respond with ONLY the category name in lowercase, nothing else.

      Description: "${description}"
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim().toLowerCase();

    // Validate if the output is one of the allowed categories
    const validCategories: Category[] = [
      'food', 'travel', 'rent', 'entertainment',
      'shopping', 'utilities', 'health', 'other'
    ];

    const category = validCategories.includes(text as Category) ? text : 'other';

    return NextResponse.json({ category });
  } catch (error) {
    console.error('Error categorizing expense:', error);
    return NextResponse.json(
      { error: 'Failed to categorize expense' },
      { status: 500 }
    );
  }
}