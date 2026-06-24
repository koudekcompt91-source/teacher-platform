import { z } from "zod";
import { Wilaya } from "@/app/generated/prisma/enums";

// All 58 wilayas as a non-empty tuple for z.enum and for rendering the select.
export const WILAYA_VALUES = Object.values(Wilaya) as [Wilaya, ...Wilaya[]];

const email = z
  .email("Please enter a valid email address.")
  .trim()
  .toLowerCase();

const password = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(72, "Password must be at most 72 characters long."); // bcrypt input limit

const fullName = z
  .string()
  .min(2, "Full name must be at least 2 characters long.")
  .max(120)
  .trim();

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug must be at least 3 characters long.")
  .max(40, "Slug must be at most 40 characters long.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens (e.g. amine-math).",
  );

export const StudentRegisterSchema = z.object({
  fullName,
  email,
  password,
});

export const TeacherRegisterSchema = z.object({
  fullName,
  email,
  password,
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone number.")
    .max(20),
  wilaya: z.enum(WILAYA_VALUES, "Please select a wilaya."),
  specialization: z
    .string()
    .trim()
    .min(2, "Please enter your specialization.")
    .max(80),
  slug,
});

export const LoginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required."),
});

export type StudentRegisterInput = z.infer<typeof StudentRegisterSchema>;
export type TeacherRegisterInput = z.infer<typeof TeacherRegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
