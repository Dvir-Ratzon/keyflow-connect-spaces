import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const projectSchema = z.object({
  name: z.string().min(1, 'נא למלא את שם הפרויקט'),
  address: z.string().min(1, 'נא למלא את הכתובת'),
  start_date: z.date({
    required_error: 'נא לבחור תאריך התחלה',
  }),
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectCreationFormRHFProps {
  onSubmit: (data: ProjectFormData) => Promise<void>;
  loading: boolean;
  onCancel: () => void;
}

export const ProjectCreationFormRHF = React.memo(({ onSubmit, loading, onCancel }: ProjectCreationFormRHFProps) => {
  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      address: '',
      start_date: new Date(),
    },
  });

  const onFormSubmit = async (data: ProjectFormData) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>שם הפרויקט *</FormLabel>
              <FormControl>
                <Input
                  placeholder="הכנס שם פרויקט"
                  className="text-right"
                  disabled={loading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>כתובת *</FormLabel>
              <FormControl>
                <Input
                  placeholder="הכנס כתובת"
                  className="text-right"
                  disabled={loading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="start_date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>תאריך התחלה *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-right font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                      disabled={loading}
                    >
                      <CalendarIcon className="ml-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "dd/MM/yyyy")
                      ) : (
                        <span>בחר תאריך</span>
                      )}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                    className="p-3"
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
          >
            ביטול
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="min-w-[100px]"
          >
            {loading ? 'יוצר...' : 'צור פרויקט'}
          </Button>
        </div>
      </form>
    </Form>
  );
});

ProjectCreationFormRHF.displayName = 'ProjectCreationFormRHF';