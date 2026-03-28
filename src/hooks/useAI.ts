import { useState, useCallback } from 'react';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
// Note: Assuming a configured firestore instance is exported from '@/lib/firebase'
import { db } from '@/lib/firebase';
import { Expense, Category } from '@/lib/types';

/**
 * Interface for cached insights stored in Firestore
 */
interface CachedInsights {
  insights: string;
  generatedAt: Timestamp;
}

/**
 * Custom hook to interact with AI features (categorization and insights)
 * Provides caching and loading state management for Gemini API calls.
 *
 * @returns {Object} Object containing AI functions and loading states
 */
export function useAI() {
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Calls the secure server endpoint to categorize an expense description
   *
   * @param {string} description - The raw expense description from the user
   * @returns {Promise<Category>} The predicted category
   */
  const categorizeExpense = useCallback(async (description: string): Promise<Category> => {
    setIsCategorizing(true);
    setError(null);
    try {
      const response = await fetch('/api/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });

      if (!response.ok) {
        throw new Error('Failed to categorize expense');
      }

      const data = await response.json();
      return data.category as Category;
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during categorization');
      return 'other'; // Fallback category
    } finally {
      setIsCategorizing(false);
    }
  }, []);

  /**
   * Generates or fetches cached spending insights for a specific group
   * Caches new insights in Firestore for 1 hour to save API costs
   *
   * @param {string} groupId - The ID of the group
   * @param {Expense[]} expenses - The list of expenses to analyze
   * @param {boolean} forceRefresh - If true, bypasses cache and regenerates
   * @returns {Promise<string>} The generated insights text
   */
  const generateGroupInsights = useCallback(
    async (groupId: string, expenses: Expense[], forceRefresh = false): Promise<string> => {
      setIsGeneratingInsights(true);
      setError(null);

      try {
        const insightsRef = doc(db, 'groups', groupId, 'insights', 'latest');

        // Check cache unless forced to refresh
        if (!forceRefresh) {
          const docSnap = await getDoc(insightsRef);

          if (docSnap.exists()) {
            const data = docSnap.data() as CachedInsights;
            const oneHourAgo = new Date();
            oneHourAgo.setHours(oneHourAgo.getHours() - 1);

            // Return cached insights if they are less than 1 hour old
            if (data.generatedAt.toDate() > oneHourAgo) {
              setIsGeneratingInsights(false);
              return data.insights;
            }
          }
        }

        // Cache miss or expired: Generate new insights via server API
        const response = await fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ expenses }),
        });

        if (!response.ok) {
          throw new Error('Failed to generate insights');
        }

        const data = await response.json();

        // Save new insights to Firestore cache
        await setDoc(insightsRef, {
          insights: data.insights,
          generatedAt: Timestamp.now(),
        });

        return data.insights;
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An error occurred generating insights');
        return 'Unable to generate insights at this time.';
      } finally {
        setIsGeneratingInsights(false);
      }
    },
    []
  );

  return {
    categorizeExpense,
    generateGroupInsights,
    isCategorizing,
    isGeneratingInsights,
    error,
  };
}