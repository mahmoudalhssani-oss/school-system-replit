import React, { useState } from "react";
import { 
  useListAttendance, 
  useCreateAttendance, 
  useDeleteAttendance,
  getListAttendanceQueryKey,
  useListStudents,
  useListClasses
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { translateAttendance } from "@/lib/constants";

const attendanceSchema = z.object({
  studentId: z.coerce.number().min(1, "الرجاء اختيار الطالب"),
  classId: z.coerce.number().min(1, "الرجاء اختيار الفصل"),
  date: z.string().min(1, "تاريخ الحضور مطلوب"),
  status: z.enum(["present", "absent", "late", "excused"], { required_error: "حالة الحضور مطلوبة" }),
  notes: z.string().optional().or(z.literal("")),
});

type AttendanceFormValues = z.infer<typeof attendanceSchema>;

export default function Attendance() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterClassId, setFilterClassId] = useState<string>("all");
  const [filterStudentId, setFilterStudentId] = useState<string>("all");

  const { data: attendanceRecords, isLoading } = useListAttendance({
    date: filterDate || undefined,
    classId: filterClassId !== "all" ? parseInt(filterClassId) : undefined,
    studentId: filterStudentId !== "all" ? parseInt(filterStudentId) : undefined,
  });
  
  const { data: students } = useListStudents();
  const { data: classes } = useListClasses();

  const createMutation = useCreateAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
        toast.success("تم تسجيل الحضور بنجاح");
        setIsCreateOpen(false);
      },
      onError: () => toast.error("حدث خطأ أثناء تسجيل الحضور"),
    }
  });

  const deleteMutation = useDeleteAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
        toast.success("تم حذف السجل بنجاح");
      },
      onError: () => toast.error("حدث خطأ أثناء الحذف"),
    }
  });

  const form = useForm<AttendanceFormValues>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      status: "present",
      notes: "",
    }
  });

  const onSubmitCreate = (data: AttendanceFormValues) => {
    createMutation.mutate({ data });
  };

  const handleDeleteClick = (id: number) => {
    deleteMutation.mutate({ id });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">الحضور والغياب</h1>
          <p className="text-muted-foreground mt-1">إدارة سجلات حضور وغياب الطلاب.</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              تسجيل حضور
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>تسجيل حالة حضور</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الطالب</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الطالب" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {students?.map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="classId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الفصل</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفصل" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {classes?.map(c => (
                            <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>التاريخ</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الحالة</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الحالة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="present">حاضر</SelectItem>
                          <SelectItem value="absent">غائب</SelectItem>
                          <SelectItem value="late">متأخر</SelectItem>
                          <SelectItem value="excused">بعذر</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات (اختياري)</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "جاري الحفظ..." : "حفظ"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-xl border">
        <Input 
          type="date" 
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="w-full sm:w-48"
        />

        <Select value={filterStudentId} onValueChange={setFilterStudentId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="تصفية حسب الطالب" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الطلاب</SelectItem>
            {students?.map(s => (
              <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterClassId} onValueChange={setFilterClassId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="تصفية حسب الفصل" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الفصول</SelectItem>
            {classes?.map(c => (
              <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">الطالب</TableHead>
              <TableHead className="text-right">الفصل</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right w-[150px]">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-10" /></TableCell>
                </TableRow>
              ))
            ) : attendanceRecords?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  لا توجد سجلات حضور
                </TableCell>
              </TableRow>
            ) : (
              attendanceRecords?.map((record) => {
                let badgeVariant: "default" | "destructive" | "secondary" | "outline" = "outline";
                if (record.status === 'present') badgeVariant = "default";
                else if (record.status === 'absent') badgeVariant = "destructive";
                else if (record.status === 'late') badgeVariant = "secondary";
                else if (record.status === 'excused') badgeVariant = "outline";

                return (
                  <TableRow key={record.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell dir="ltr" className="text-right">
                      {format(new Date(record.date), 'yyyy/MM/dd')}
                    </TableCell>
                    <TableCell className="font-medium">{record.studentName}</TableCell>
                    <TableCell>{record.className}</TableCell>
                    <TableCell>
                      <Badge variant={badgeVariant}>{translateAttendance(record.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                            <AlertDialogDescription>
                              هل أنت متأكد من حذف سجل الحضور هذا؟
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse sm:space-x-reverse space-x-2">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleDeleteClick(record.id)}
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}
