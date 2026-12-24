import { z } from "zod"

export const staffLoginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
})
export type StaffLoginValues = z.infer<typeof staffLoginSchema>

export const rwandaPhone = z
  .string()
  .min(1, "Enter your phone number")
  .regex(/^(\+?250|0)?7\d{8}$/, "Enter a valid Rwandan phone number")

export const phoneLoginSchema = z.object({ phone: rwandaPhone })
export type PhoneLoginValues = z.infer<typeof phoneLoginSchema>

export const emailOnlySchema = z.object({ email: z.email("Enter a valid email address") })

const passwordField = z.string().min(8, "Use at least 8 characters")

export const newPasswordSchema = z
  .object({ password: passwordField, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

export const groupDetailsSchema = z.object({
  groupName: z.string().min(2, "Enter your group's name"),
  leaderName: z.string().min(2, "Enter your name"),
  district: z.string().min(1, "Choose your district"),
  memberCount: z.string().min(1, "Enter roughly how many members"),
})
export type GroupDetailsValues = z.infer<typeof groupDetailsSchema>

export const joinDetailsSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
})
export type JoinDetailsValues = z.infer<typeof joinDetailsSchema>

export const rwandaDistricts = [
  "Gasabo",
  "Kicukiro",
  "Nyarugenge",
  "Musanze",
  "Huye",
  "Rubavu",
  "Rusizi",
  "Nyagatare",
] as const
