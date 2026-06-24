"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import {
  registerStudent,
  registerTeacher,
  type AuthFormState,
} from "@/app/actions/auth";
import { WILAYA_VALUES } from "@/lib/validation";
import { Field, FormMessage, SubmitButton } from "../_components/form-ui";

type Mode = "student" | "teacher";

export default function RegisterPage() {
  const [mode, setMode] = useState<Mode>("student");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create your account
        </h1>
        <p className="text-sm text-zinc-500">
          {mode === "student"
            ? "Sign up as a student to enroll in courses."
            : "Sign up as a teacher to publish courses."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
        <TabButton
          active={mode === "student"}
          onClick={() => setMode("student")}
        >
          Student
        </TabButton>
        <TabButton
          active={mode === "teacher"}
          onClick={() => setMode("teacher")}
        >
          Teacher
        </TabButton>
      </div>

      {mode === "student" ? <StudentForm /> : <TeacherForm />}

      <p className="text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-9 rounded-md text-sm font-medium transition ${
        active
          ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
          : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
      }`}
    >
      {children}
    </button>
  );
}

function StudentForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    registerStudent,
    undefined,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage message={state?.message} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        errors={state?.errors?.fullName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        errors={state?.errors?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        errors={state?.errors?.password}
      />
      <SubmitButton pending={pending}>Create student account</SubmitButton>
    </form>
  );
}

function TeacherForm() {
  const selectId = useId();
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    registerTeacher,
    undefined,
  );
  const wilayaError = state?.errors?.wilaya?.length;

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage message={state?.message} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        errors={state?.errors?.fullName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        errors={state?.errors?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        errors={state?.errors?.password}
      />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        errors={state?.errors?.phone}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Wilaya
        </label>
        <select
          id={selectId}
          name="wilaya"
          defaultValue=""
          aria-invalid={Boolean(wilayaError)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        >
          <option value="" disabled>
            Select a wilaya
          </option>
          {WILAYA_VALUES.map((w) => (
            <option key={w} value={w}>
              {w.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        {wilayaError ? (
          <p className="text-xs text-red-600 dark:text-red-400">
            {state!.errors!.wilaya![0]}
          </p>
        ) : null}
      </div>

      <Field
        label="Specialization"
        name="specialization"
        placeholder="e.g. Mathematics"
        errors={state?.errors?.specialization}
      />
      <Field
        label="Teacher slug"
        name="slug"
        placeholder="e.g. amine-math"
        hint="Your public handle. Lowercase letters, numbers, and hyphens."
        errors={state?.errors?.slug}
      />
      <SubmitButton pending={pending}>Create teacher account</SubmitButton>
    </form>
  );
}
