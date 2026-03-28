import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Expense } from '@/lib/types';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
  try {
    const { expenses } = await req.json();

    if (!Array.isArray(expenses) || expenses.length === 0) {
      return NextResponse.json(
        { error: 'A non-empty array of expenses is required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      console.warn('GEMINI_API_KEY is missing. Returning default insights.');
      return NextResponse.json({
        insights: 'Gemini API key is not configured. Unable to generate real-time insights.',
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Format expenses for the prompt
    const formattedExpenses = expenses
      .map(
        (e: Expense) =>
          `- ${e.date ? new Date(e.date).toLocaleDateString() : 'Unknown Date'}: ${e.description} (${e.amount} ${e.category})`
      )
      .join('\n');

    const prompt = `
      You are an expert financial advisor analyzing a group's shared expenses.
      Review the following list of expenses:

      ${formattedExpenses}

      Provide 3-4 concise, actionable insights or spending patterns.
      Keep your tone helpful, direct, and non-judgmental. Limit your response to 150 words.
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    return NextResponse.json({ insights: text });
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}