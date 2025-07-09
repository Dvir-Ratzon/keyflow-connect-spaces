
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ChatIssue {
  id: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'addressed' | 'resolved';
  mentionedAt: string;
  relatedMessages: string[];
}

export const useIssueTracking = () => {
  const [isExtracting, setIsExtracting] = useState(false);

  // Extract issues from chat messages using AI
  const extractIssuesFromChat = useCallback(async (messages: any[]): Promise<ChatIssue[]> => {
    if (!messages || messages.length === 0) return [];
    
    try {
      setIsExtracting(true);
      
      // Prepare conversation text for analysis
      const conversationText = messages
        .filter(msg => !msg.is_ai_response) // Only user messages
        .map(msg => `[${new Date(msg.created_at).toLocaleString('he-IL')}] ${msg.content}`)
        .join('\n\n');

      if (!conversationText.trim()) return [];

      console.log('Extracting issues from conversation:', { messageCount: messages.length });

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: `אנא נתח את הטקסט הבא וחלץ כל בעיה או תקלה שהוזכרה על ידי הדייר. 
          עבור כל בעיה, ספק:
          1. תיאור קצר של הבעיה
          2. קטגוריה (חשמל/אינסטלציה/מיזוג/גז/לחות/חלונות/דלתות/ניקיון/צביעה/אחר)
          3. דחיפות (נמוכה/בינונית/גבוהה)
          
          החזר את התוצאה בפורמט JSON כמו כך:
          [
            {
              "description": "תיאור הבעיה",
              "category": "קטגוריה", 
              "priority": "דחיפות",
              "status": "open"
            }
          ]
          
          טקסט השיחה:
          ${conversationText}`,
          messages: []
        }
      });

      if (error) {
        console.error('Error extracting issues:', error);
        return [];
      }

      // Try to parse JSON response
      let issues: ChatIssue[] = [];
      try {
        const response = data.response;
        // Look for JSON in the response
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedIssues = JSON.parse(jsonMatch[0]);
          issues = parsedIssues.map((issue: any, index: number) => ({
            id: `issue-${Date.now()}-${index}`,
            description: issue.description || '',
            category: issue.category || 'אחר',
            priority: issue.priority === 'גבוהה' ? 'high' : 
                     issue.priority === 'בינונית' ? 'medium' : 'low',
            status: 'open',
            mentionedAt: new Date().toISOString(),
            relatedMessages: messages.filter(msg => !msg.is_ai_response).map(msg => msg.id)
          }));
        }
      } catch (parseError) {
        console.error('Error parsing issues JSON:', parseError);
      }

      console.log('Extracted issues:', issues);
      return issues;

    } catch (error) {
      console.error('Error in extractIssuesFromChat:', error);
      return [];
    } finally {
      setIsExtracting(false);
    }
  }, []);

  // Convert chat issue to formal service request
  const convertIssueToServiceRequest = useCallback(async (issue: ChatIssue, projectId: string, contractorId: string) => {
    try {
      const { data, error } = await supabase
        .from('service_requests')
        .insert({
          title: `בעיה בצ'אט: ${issue.description.substring(0, 50)}...`,
          description: issue.description,
          category: issue.category,
          priority: issue.priority,
          project_id: projectId,
          contractor_id: contractorId,
          tenant_id: (await supabase.auth.getUser()).data.user?.id
        })
        .select()
        .single();

      if (error) throw error;

      console.log('Created service request from chat issue:', data.id);
      return data;
    } catch (error) {
      console.error('Error converting issue to service request:', error);
      throw error;
    }
  }, []);

  return {
    extractIssuesFromChat,
    convertIssueToServiceRequest,
    isExtracting
  };
};
