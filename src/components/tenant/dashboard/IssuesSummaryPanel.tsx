
import React from 'react';
import { AlertTriangle, CheckCircle, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChatIssue } from '@/hooks/useIssueTracking';

interface IssuesSummaryPanelProps {
  issues: ChatIssue[];
  onConvertToServiceRequest: (issue: ChatIssue) => void;
  isConverting: boolean;
}

const IssuesSummaryPanel: React.FC<IssuesSummaryPanelProps> = ({
  issues,
  onConvertToServiceRequest,
  isConverting
}) => {
  if (issues.length === 0) {
    return null;
  }

  const openIssues = issues.filter(issue => issue.status === 'open');
  const resolvedIssues = issues.filter(issue => issue.status === 'resolved');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'גבוהה';
      case 'medium': return 'בינונית';
      case 'low': return 'נמוכה';
      default: return 'לא צוין';
    }
  };

  return (
    <Card className="mb-4 border-blue-200 bg-blue-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-blue-900">
          <AlertTriangle className="h-5 w-5" />
          סיכום בעיות מהצ'אט
          <Badge variant="secondary" className="mr-auto">
            {openIssues.length} פתוחות
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {openIssues.map((issue) => (
          <div key={issue.id} className="bg-white p-3 rounded-lg border border-blue-200">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 mb-1">
                  {issue.description}
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {issue.category}
                  </span>
                  <Badge className={getPriorityColor(issue.priority)} variant="secondary">
                    {getPriorityText(issue.priority)}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(issue.mentionedAt).toLocaleDateString('he-IL')}
                  </div>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onConvertToServiceRequest(issue)}
                disabled={isConverting}
                className="text-blue-600 border-blue-300 hover:bg-blue-50"
              >
                <Plus className="h-3 w-3 ml-1" />
                פתח פנייה
              </Button>
            </div>
          </div>
        ))}

        {resolvedIssues.length > 0 && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium text-green-700 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              בעיות שטופלו ({resolvedIssues.length})
            </summary>
            <div className="mt-2 space-y-2">
              {resolvedIssues.map((issue) => (
                <div key={issue.id} className="bg-green-50 p-2 rounded text-sm text-green-800">
                  {issue.description}
                </div>
              ))}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
};

export default IssuesSummaryPanel;
