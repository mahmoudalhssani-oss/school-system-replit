import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner"; // sonner instead of toaster for better UX
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import StudentDetail from "@/pages/StudentDetail";
import StudentReport from "@/pages/StudentReport";
import Teachers from "@/pages/Teachers";
import Subjects from "@/pages/Subjects";
import Classes from "@/pages/Classes";
import Enrollments from "@/pages/Enrollments";
import Grades from "@/pages/Grades";
import Attendance from "@/pages/Attendance";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/students" component={Students} />
        <Route path="/students/:id/report" component={StudentReport} />
        <Route path="/students/:id" component={StudentDetail} />
        <Route path="/teachers" component={Teachers} />
        <Route path="/subjects" component={Subjects} />
        <Route path="/classes" component={Classes} />
        <Route path="/enrollments" component={Enrollments} />
        <Route path="/grades" component={Grades} />
        <Route path="/attendance" component={Attendance} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster richColors position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;