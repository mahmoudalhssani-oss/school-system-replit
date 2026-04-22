import React from "react";
import { 
  useGetDashboardSummary, 
  useGetGradeDistribution,
  useGetAttendanceOverview,
  useGetTopStudents,
  useGetRecentActivity
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, GraduationCap, School, BookOpen, Activity, ArrowUpRight, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { translateActivity, translateAttendance } from "@/lib/constants";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: gradeDistribution, isLoading: isLoadingDist } = useGetGradeDistribution();
  const { data: attendance, isLoading: isLoadingAtt } = useGetAttendanceOverview();
  const { data: topStudents, isLoading: isLoadingTop } = useGetTopStudents();
  const { data: recentActivity, isLoading: isLoadingActivity } = useGetRecentActivity();

  const COLORS = ['#0ea5e9', '#f59e0b', '#10b981', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-1">نظرة عامة على أداء المدرسة وإحصائياتها.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard 
          title="إجمالي الطلاب" 
          value={summary?.studentsCount} 
          icon={Users} 
          loading={isLoadingSummary} 
          trend="+4%"
        />
        <SummaryCard 
          title="المعلمون" 
          value={summary?.teachersCount} 
          icon={GraduationCap} 
          loading={isLoadingSummary}
        />
        <SummaryCard 
          title="الفصول الدراسية" 
          value={summary?.classesCount} 
          icon={School} 
          loading={isLoadingSummary}
        />
        <SummaryCard 
          title="متوسط الدرجات" 
          value={summary?.averageGrade ? `${summary.averageGrade.toFixed(1)}%` : undefined} 
          icon={Activity} 
          loading={isLoadingSummary}
          trend="+1.2%"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Grade Distribution Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>توزيع الطلاب حسب الصف</CardTitle>
            <CardDescription>عدد الطلاب في كل مرحلة دراسية</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            {isLoadingDist ? (
              <Skeleton className="h-[300px] w-full" />
            ) : gradeDistribution && gradeDistribution.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradeDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="gradeLevel" 
                      tickFormatter={(value) => `الصف ${value}`}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f3f4f6' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelFormatter={(v) => `الصف ${v}`}
                      formatter={(v: number) => [v, 'طالب']}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border border-dashed rounded-lg">
                لا توجد بيانات متاحة
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attendance Overview */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>نظرة عامة على الحضور</CardTitle>
            <CardDescription>آخر 30 يوماً</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingAtt ? (
              <Skeleton className="h-[300px] w-full" />
            ) : attendance && attendance.length > 0 ? (
              <div className="h-[300px] w-full flex flex-col items-center">
                <ResponsiveContainer width="100%" height="80%">
                  <PieChart>
                    <Pie
                      data={attendance}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                      nameKey="status"
                    >
                      {attendance.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(v: number) => [v, 'سجل']}
                      labelFormatter={() => ''}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', textAlign: 'right', direction: 'rtl' }}
                      itemSorter={(item) => ({...item, name: translateAttendance(item.name as string)})}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-4 mt-4 w-full">
                  {attendance.map((item, i) => (
                    <div key={item.status} className="flex items-center gap-2 text-sm">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                      <span className="text-muted-foreground">{translateAttendance(item.status)}:</span>
                      <span className="font-medium">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border border-dashed rounded-lg">
                لا توجد بيانات متاحة
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Students */}
        <Card>
          <CardHeader>
            <CardTitle>الطلاب الأوائل</CardTitle>
            <CardDescription>أعلى الطلاب من حيث متوسط الدرجات</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingTop ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : topStudents && topStudents.length > 0 ? (
              <div className="space-y-4">
                {topStudents.map((student, i) => (
                  <div key={student.studentId} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-muted-foreground">الصف {student.gradeLevel}</p>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                      {student.averageScore}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground border border-dashed rounded-lg">
                لا توجد بيانات متاحة
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>أحدث النشاطات</CardTitle>
            <CardDescription>آخر التسجيلات والدرجات المضافة</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingActivity ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className={`mt-0.5 w-2 h-2 rounded-full mt-1.5 shrink-0 ${activity.type === 'enrollment' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm leading-none font-medium">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.timestamp), 'PPP', { locale: ar })} - {translateActivity(activity.type)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground border border-dashed rounded-lg">
                لا توجد نشاطات حديثة
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, loading, trend }: any) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-2xl font-bold">{value || 0}</div>
        )}
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <span className="text-emerald-500">{trend}</span> من الشهر الماضي
          </p>
        )}
      </CardContent>
    </Card>
  );
}