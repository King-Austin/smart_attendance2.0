import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, ScanFace } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authService } from "@/services/authService";
import { useAuth, getRoleDashboardPath } from "@/hooks/useAuth";
import type { Role } from "@/types";

const searchSchema = z.object({
  role: z.enum(["student", "lecturer", "admin"]).optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign In — Smart Campus Presence" },
      {
        name: "description",
        content: "Sign in to Smart Campus Presence as a student, lecturer, or administrator.",
      },
      { property: "og:title", content: "Sign In — Smart Campus Presence" },
      {
        property: "og:description",
        content: "Secure sign-in for students, lecturers, and admins on Smart Campus Presence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { signIn, user, hydrated } = useAuth();
  const [role, setRole] = useState<Role>(search.role ?? "student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || !user) return;
    navigate({ to: getRoleDashboardPath(user.role), replace: true });
  }, [user, hydrated, navigate]);

  if (hydrated && user) {
    return null;
  }

  const handleRole = (next: Role) => {
    setRole(next);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await authService.signIn({ email, password, role });
      signIn(user);
      toast.success(`Signed in as ${user.name}`);
      if (role === "admin") {
        navigate({ to: "/admin/dashboard" });
      } else if (role === "student") {
        navigate({ to: "/student/dashboard" });
      } else {
        navigate({ to: "/lecturer/dashboard" });
      }
    } catch (err) {
      const description =
        err instanceof Error
          ? err.message
          : "Invalid credentials. Please check your email and password.";
      toast.error("Sign-in failed", {
        description,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen items-center justify-center bg-background px-4 py-10 outline-none"
    >
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="rounded-lg bg-primary p-2 text-primary-foreground">
            <ScanFace className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-sm font-semibold text-foreground">Smart Campus Presence</span>
        </Link>

        <Card>
          <CardContent className="p-6">
            <h1 className="text-xl font-semibold text-foreground">Sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Select your role and enter your institutional credentials.
            </p>

            <Tabs value={role} onValueChange={(v) => handleRole(v as Role)} className="mt-5">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="student">Student</TabsTrigger>
                <TabsTrigger value="lecturer">Lecturer</TabsTrigger>
              </TabsList>
            </Tabs>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  This device keeps you signed in until you sign out.
                </p>
                <button
                  type="button"
                  className="text-sm font-medium text-primary underline underline-offset-4"
                  onClick={() => toast.info("Password reset is not available yet.")}
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign in
              </Button>
            </form>

            <div className="mt-6 space-y-1 text-center text-sm text-muted-foreground">
              <p>
                New student?{" "}
                <Link
                  to="/register/student"
                  className="font-medium text-primary underline underline-offset-4"
                >
                  Create a student account
                </Link>
              </p>
              <p>
                Lecturer?{" "}
                <Link
                  to="/register/lecturer"
                  className="font-medium text-primary underline underline-offset-4"
                >
                  Register as a lecturer
                </Link>
              </p>
              <div className="pt-2 border-t border-border/60 flex flex-col items-center gap-2">
                <a
                  href="https://jtezcxkjjrrzqakrfukf.supabase.co/storage/v1/object/public/app-releases/smart-attendance.apk"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="smart-attendance.apk"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  📱 Download Android App (.APK)
                </a>
                <Link
                  to="/admin/auth"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                >
                  Administrator Portal →
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
