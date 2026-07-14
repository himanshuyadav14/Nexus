"use client";

import React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { loginSchema, LoginInput } from "@/lib/validators";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const { login, isLoggingIn } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    login(data);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Welcome back
        </h1>
        <p className="text-sm text-neutral-500">
          Enter your details below to sign in to your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-neutral-300">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
            {...register("email")}
            disabled={isLoggingIn}
          />
          {errors.email && (
            <p className="text-xs font-medium text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-neutral-300">
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-neutral-400 hover:text-white hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
            {...register("password")}
            disabled={isLoggingIn}
          />
          {errors.password && (
            <p className="text-xs font-medium text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-white font-medium text-black hover:bg-neutral-200"
          disabled={isLoggingIn}
        >
          {isLoggingIn ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="text-center text-sm text-neutral-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-white hover:underline"
        >
          Sign up
        </Link>
      </div>
    </div>
  );
}
