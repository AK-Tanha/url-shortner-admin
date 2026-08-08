import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Calendar, Shield } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { getProfile, updateProfile, type Profile } from "@/lib/api/profile";

const profileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.union([
    z.literal(""),
    z.string().min(6, "Password must be at least 6 characters"),
  ]),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        email: profile.email,
        password: "",
      });
    }
  }, [profile, form]);

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated: Profile) => {
      queryClient.setQueryData(["profile"], updated);
      form.reset({ name: updated.name, email: updated.email, password: "" });
      toast.success("Profile updated successfully!");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update profile"),
  });

  function onSubmit(values: ProfileFormValues) {
    updateMutation.mutate({
      name: values.name,
      email: values.email,
      password: values.password ? values.password : undefined,
    });
  }

  const initials = (profile?.name || user?.name || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const joinedAt = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">
          Manage your account settings and personal information.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Profile Card */}
        <Card className="lg:col-span-1">
          {isLoading ? (
            <CardContent className="space-y-4">
              <Skeleton className="mx-auto h-24 w-24 rounded-full" />
              <Skeleton className="mx-auto h-5 w-32" />
              <Skeleton className="mx-auto h-4 w-48" />
            </CardContent>
          ) : (
            <>
              <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="" alt={profile?.name} />
                  <AvatarFallback className="text-2xl">{initials || "U"}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <CardTitle className="text-xl">{profile?.name}</CardTitle>
                  <CardDescription>{profile?.email}</CardDescription>
                </div>
                <Badge variant="secondary" className="mt-2">
                  <Shield className="mr-1 h-3 w-3" />
                  {profile?.role === "SUPERADMIN" ? "Super Admin" : "Admin"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{profile?.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Joined {joinedAt}</span>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>

        {/* Right Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your account details here.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FieldGroup>
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input placeholder="Your name" {...form.register("name")} />
                  <FieldError>{form.formState.errors.name?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel>Email</FieldLabel>
                  <Input type="email" placeholder="name@example.com" {...form.register("email")} />
                  <FieldError>{form.formState.errors.email?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel>Password</FieldLabel>
                  <Input
                    type="password"
                    placeholder="Leave blank to keep current password"
                    {...form.register("password")}
                  />
                  <FieldError>{form.formState.errors.password?.message}</FieldError>
                </Field>
              </FieldGroup>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                  disabled={updateMutation.isPending}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
