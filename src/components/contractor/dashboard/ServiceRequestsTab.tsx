
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Filter, Plus, Eye } from 'lucide-react';

// Mock data for now - will be replaced with Supabase queries
const mockServiceRequests = [
  {
    id: '1',
    title: 'בעיה בצנרת במטבח',
    tenant: 'שרה כהן',
    apartment: 'דירה 12',
    status: 'urgent',
    priority: 'דחוף',
    date: '15.1.2024',
    category: 'צנרת'
  },
  {
    id: '2',
    title: 'תיקון דלת כניסה',
    tenant: 'דוד לוי',
    apartment: 'דירה 8',
    status: 'in_progress',
    priority: 'בינוני',
    date: '14.1.2024',
    category: 'נגרות'
  }
];

const ServiceRequestsTab = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'urgent':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">דחוף</Badge>;
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">בטיפול</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">הושלם</Badge>;
      default:
        return <Badge variant="outline">ממתין</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ניהול קריאות שירות</h1>
          <p className="text-gray-600">נהל וטפל בקריאות שירות מהדיירים</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 ml-2" />
          בקשת שירות חדשה
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Filter className="h-5 w-5" />
            חיפוש וסינון
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="חפש לפי נושא, דייר או דירה..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="כל הסטטוסים" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל הסטטוסים</SelectItem>
                <SelectItem value="urgent">דחוף</SelectItem>
                <SelectItem value="in_progress">בטיפול</SelectItem>
                <SelectItem value="completed">הושלם</SelectItem>
                <SelectItem value="pending">ממתין</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="כל העדיפויות" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל העדיפויות</SelectItem>
                <SelectItem value="high">דחוף</SelectItem>
                <SelectItem value="medium">בינוני</SelectItem>
                <SelectItem value="low">נמוך</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Service Requests Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">פעולות</TableHead>
                <TableHead className="text-right">עדיפות</TableHead>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead className="text-right">תאריך</TableHead>
                <TableHead className="text-right">נושא הבקשה</TableHead>
                <TableHead className="text-right">דייר/דירה</TableHead>
                <TableHead className="text-right">מס'</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockServiceRequests.map((request, index) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm ${request.status === 'urgent' ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                      {request.priority}
                    </span>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(request.status)}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {request.date}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">{request.title}</div>
                      <div className="text-sm text-gray-500">{request.category}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">{request.tenant}</div>
                      <div className="text-sm text-gray-500">{request.apartment}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {index + 1}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceRequestsTab;
