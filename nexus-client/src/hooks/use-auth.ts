import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { consumeAuthNext, stashAuthNext } from "@/lib/auth-redirect";
import { getErrorMessage } from "@/lib/utils";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setAuth, clearAuth } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: AuthService.login,
    onSuccess: (user) => {
      setAuth(user);
      toast.success("Logged in successfully!");
      // Keep ?next= in stash in case a concurrent redirect races
      const fromQuery =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      stashAuthNext(fromQuery);
      const next = consumeAuthNext();
      router.replace(next || "/onboarding");
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const registerMutation = useMutation({
    mutationFn: AuthService.register,
    onSuccess: (user) => {
      setAuth(user);
      toast.success("Account registered successfully!");
      const fromQuery =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      stashAuthNext(fromQuery);
      const next = consumeAuthNext();
      router.replace(next || "/onboarding");
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const logoutMutation = useMutation({
    mutationFn: AuthService.logout,
    onSuccess: () => {
      clearAuth();
      toast.success("Logged out successfully");
      router.push("/login");
      queryClient.clear();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: AuthService.forgotPassword,
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      AuthService.resetPassword(token, password),
    onSuccess: () => {
      toast.success("Password reset successfully. Please log in.");
      router.push("/login");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  return {
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    forgotPassword: forgotPasswordMutation.mutate,
    isSendingForgotPassword: forgotPasswordMutation.isPending,
    forgotPasswordData: forgotPasswordMutation.data,
    resetPassword: resetPasswordMutation.mutate,
    isResettingPassword: resetPasswordMutation.isPending,
  };
}
