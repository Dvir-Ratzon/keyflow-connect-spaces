import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  CheckSquare, 
  Clock, 
  Calendar, 
  Edit, 
  Trash2,
  ListTodo
} from 'lucide-react';
import { useContractorTasks, ContractorTask, TaskStatus } from '@/hooks/useContractorTasks';
import CreateTaskDialog from './CreateTaskDialog';
import EditTaskDialog from './EditTaskDialog';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';

interface TaskManagerProps {
  contractorId?: string;
}

const TaskManager: React.FC<TaskManagerProps> = ({ contractorId }) => {
  const { tasks, updateTask, deleteTask, isLoading } = useContractorTasks(contractorId);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<ContractorTask | null>(null);
  const [sortBy, setSortBy] = useState<'status' | 'due_date' | 'created_at'>('created_at');

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'To Do':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Done':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'To Do':
        return <ListTodo className="h-4 w-4" />;
      case 'In Progress':
        return <Clock className="h-4 w-4" />;
      case 'Done':
        return <CheckSquare className="h-4 w-4" />;
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    if (sortBy === 'status') {
      const statusOrder = { 'To Do': 0, 'In Progress': 1, 'Done': 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    }
    if (sortBy === 'due_date') {
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask({ taskId, updates: { status: newStatus } });
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('האם אתה בטוח שברצונך למחוק את המשימה?')) {
      deleteTask(taskId);
    }
  };

  if (isLoading) {
    return (
      <Card className="shadow-sm border-gray-200" dir="rtl">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div dir="rtl">
      <Card className="bg-white border border-gray-200 shadow-md rounded-xl p-6 transition hover:shadow-lg">
        <CardHeader className="pb-4 border-b border-gray-100 bg-white rounded-t-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <ListTodo className="h-7 w-7 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">ניהול משימות</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-sm border border-gray-300 rounded-md px-2 py-1 w-full sm:w-auto"
                dir="rtl"
              >
                <option value="created_at">מיין לפי תאריך יצירה</option>
                <option value="status">מיין לפי סטטוס</option>
                <option value="due_date">מיין לפי תאריך יעד</option>
              </select>
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-full px-4 py-2 flex items-center gap-2 w-full sm:w-auto shadow"
              >
                <Plus className="h-4 w-4 ml-2" />
                הוסף משימה
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 sm:p-6 bg-gray-50 rounded-b-xl">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ListTodo className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">אין משימות עדיין</h3>
              <p className="mb-6">צור את המשימה הראשונה שלך כדי להתחיל</p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-full px-4 py-2 flex items-center gap-2 mx-auto shadow"
              >
                <Plus className="h-4 w-4 ml-2" />
                הוסף משימה
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-lg text-gray-900 break-words">{task.title}</span>
                      <Badge className={getStatusColor(task.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(task.status)}
                          <span>{task.status === 'To Do' ? 'לביצוע' : task.status === 'In Progress' ? 'בתהליך' : 'הושלם'}</span>
                        </div>
                      </Badge>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mb-1 break-words">{task.description}</p>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                      {task.due_date && (
                        <>
                          <Calendar className="h-4 w-4" />
                          <span>יעד: {format(new Date(task.due_date), 'dd/MM/yyyy', { locale: he })}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-row sm:flex-col gap-2 sm:items-end">
                    {task.status !== 'Done' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(task.id, task.status === 'To Do' ? 'In Progress' : 'Done')}
                        className="text-xs"
                        title={task.status === 'To Do' ? 'התחל' : 'סמן כהושלם'}
                      >
                        {task.status === 'To Do' ? 'התחל' : 'סמן כהושלם'}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(task.id, 'In Progress')}
                        className="text-xs"
                        title="בטל השלמה"
                      >
                        בטל השלמה
                      </Button>
                    )}
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingTask(task)}
                        className="text-blue-600 hover:text-blue-800"
                        title="ערוך"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-red-600 hover:text-red-800"
                        title="מחק"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CreateTaskDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        contractorId={contractorId}
      />

      {editingTask && (
        <EditTaskDialog
          open={!!editingTask}
          onOpenChange={() => setEditingTask(null)}
          task={editingTask}
        />
      )}
    </div>
  );
};

export default TaskManager;
