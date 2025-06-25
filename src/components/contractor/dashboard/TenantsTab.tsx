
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
import { Search, Filter, Plus, Eye, Edit, Trash2 } from 'lucide-react';

// Mock data for now - will be replaced with Supabase queries
const mockTenants = [
  {
    id: '1',
    name: 'דוד לוי',
    apartment: 'דירה 8',
    phone: '052-9876543',
    email: 'david@example.com',
    joinDate: '10.1.2023',
    project: 'שכונת הזיתים',
    status: 'active'
  },
  {
    id: '2',
    name: 'מירי אברהם',
    apartment: 'דירה 5',
    phone: '053-5566778',
    email: 'miri@example.com',
    joinDate: '20.11.2022',
    project: 'מגדלי הים התיכון',
    status: 'active'
  }
];

const TenantsTab = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">פעיל</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">לא פעיל</Badge>;
      default:
        return <Badge variant="outline">לא ידוע</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ניהול דיירים</h1>
          <p className="text-gray-600">נהל מידע על הדיירים בפרויקטים שלך</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 ml-2" />
          דייר חדש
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="חפש לפי שם, דירה, אימייל או טלפון..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger>
                <SelectValue placeholder="כל הפרויקטים" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל הפרויקטים</SelectItem>
                <SelectItem value="project1">שכונת הזיתים</SelectItem>
                <SelectItem value="project2">מגדלי הים התיכון</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tenants Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">פעולות</TableHead>
                <TableHead className="text-right">תאריך כניסה</TableHead>
                <TableHead className="text-right">פרויקט</TableHead>
                <TableHead className="text-right">מספר טלפון</TableHead>
                <TableHead className="text-right">דירה</TableHead>
                <TableHead className="text-right">שם הדייר</TableHead>
                <TableHead className="text-right">מס'</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTenants.map((tenant, index) => (
                <TableRow key={tenant.id}>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {tenant.joinDate}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">{tenant.project}</div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {tenant.phone}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-gray-900">{tenant.apartment}</div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">{tenant.name}</div>
                      <div className="text-sm text-gray-500">{tenant.email}</div>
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

export default TenantsTab;
