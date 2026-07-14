"use client";

import React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { registerSchema, RegisterInput } from "@/lib/validators";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const { register: signup, isRegistering } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterInput) => {
    signup(data);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Create an account
        </h1>
        <p className="text-sm text-neutral-500">
          Enter your details below to create your collaborative workspace
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="text-neutral-300">
            Display name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            className="border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
            {...register("name")}
            disabled={isRegistering}
          />
          {errors.name && (
            <p className="text-xs font-medium text-red-500">
              {errors.name.message}
            </p>
          )}
        </div>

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
            disabled={isRegistering}
          />
          {errors.email && (
            <p className="text-xs font-medium text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="text-neutral-300">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
            {...register("password")}
            disabled={isRegistering}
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
          disabled={isRegistering}
        >
          {isRegistering ? "Creating account..." : "Sign Up"}
        </Button>
      </form>

      <div className="text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-white hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
