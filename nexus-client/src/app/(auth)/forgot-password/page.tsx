"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { forgotPasswordSchema, ForgotPasswordInput } from "@/lib/validators";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const { forgotPassword, isSendingForgotPassword, forgotPasswordData } =
    useAuth();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordInput) => {
    forgotPassword(data.email, {
      onSuccess: () => {
        setSubmitted(true);
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Reset password
        </h1>
        <p className="text-sm text-neutral-500">
          Enter your email address and we will generate a recovery link for you
        </p>
      </div>

      {!submitted ? (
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
              disabled={isSendingForgotPassword}
            />
            {errors.email && (
              <p className="text-xs font-medium text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-white font-medium text-black hover:bg-neutral-200"
            disabled={isSendingForgotPassword}
          >
            {isSendingForgotPassword
              ? "Generating link..."
              : "Generate Reset Link"}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-4 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-center">
          <p className="text-sm font-medium text-green-500">
            Password reset link generated!
          </p>

          {forgotPasswordData?.resetLink && (
            <div className="mt-2 flex flex-col gap-2 rounded border border-neutral-800 bg-black p-3 text-left">
              <span className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
                Demo Link:
              </span>
              <a
                href={forgotPasswordData.resetLink}
                className="break-all text-xs text-neutral-300 hover:underline"
              >
                {forgotPasswordData.resetLink}
              </a>
              <span className="text-[10px] text-neutral-600">
                Click this link directly to proceed with updating your password.
              </span>
            </div>
          )}
        </div>
      )}

      <div className="text-center text-sm text-neutral-500">
        Back to{" "}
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
