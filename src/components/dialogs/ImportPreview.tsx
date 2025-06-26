
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle, XCircle, Clock, Trash2, Play, AlertTriangle } from 'lucide-react';
import { useCSVImport } from '@/hooks/useCSVImport';

const ImportPreview = () => {
  const { importRecords, isLoading, processImport, clearImportData } = useCSVImport();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">הושלם</Badge>;
      case 'error':
        return <Badge variant="destructive">שגיאה</Badge>;
      default:
        return <Badge variant="secondary">ממתין</Badge>;
    }
  };

  const pendingRecords = importRecords.filter(r => r.import_status === 'pending');
  const successRecords = importRecords.filter(r => r.import_status === 'success');
  const errorRecords = importRecords.filter(r => r.import_status === 'error');

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">טוען נתוני ייבוא...</div>
        </CardContent>
      </Card>
    );
  }

  if (importRecords.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500">
            אין נתוני ייבוא להצגה
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>סטטוס ייבוא</span>
            <div className="flex gap-2">
              {pendingRecords.length > 0 && (
                <Button
                  onClick={() => processImport.mutate()}
                  disabled={processImport.isPending}
                  size="sm"
                  className="gap-2"
                >
                  <Play className="h-4 w-4" />
                  {processImport.isPending ? 'מעבד...' : 'הפעל ייבוא'}
                </Button>
              )}
              <Button
                onClick={() => clearImportData.mutate()}
                disabled={clearImportData.isPending}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                נקה הכל
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            סה"כ: {importRecords.length} רשומות | 
            הושלם: {successRecords.length} | 
            שגיאות: {errorRecords.length} | 
            ממתין: {pendingRecords.length}
          </CardDescription>
        </CardHeader>
      </Card>

      {errorRecords.length > 0 && (
        <Alert variant="destructive" className="text-right">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {errorRecords.length} רשומות נכשלו בייבוא. בדוק את השגיאות בטבלה למטה.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>פרטי ייבוא</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead className="text-right">אימייל</TableHead>
                <TableHead className="text-right">שם מלא</TableHead>
                <TableHead className="text-right">טלפון</TableHead>
                <TableHead className="text-right">יחידה</TableHead>
                <TableHead className="text-right">שגיאה</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {importRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(record.import_status)}
                      {getStatusBadge(record.import_status)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{record.email}</TableCell>
                  <TableCell className="text-right">{record.full_name}</TableCell>
                  <TableCell className="text-right">{record.phone || '-'}</TableCell>
                  <TableCell className="text-right">{record.unit_number || '-'}</TableCell>
                  <TableCell className="text-right">
                    {record.error_message && (
                      <span className="text-red-600 text-sm">{record.error_message}</span>
                    )}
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

export default ImportPreview;
