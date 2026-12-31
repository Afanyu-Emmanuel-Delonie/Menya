import { z } from "zod"

import type { LoanProduct } from "@/types/loan-product"

export const productFormSchema = z
  .object({
    name: z.string().min(2, "Enter a product name"),
    description: z.string().min(10, "Describe who this product is for"),
    minAmount: z.number("Enter a minimum amount").int().positive("Enter a minimum amount"),
    maxAmount: z.number("Enter a maximum amount").int().positive("Enter a maximum amount"),
    minTermMonths: z.number("Enter a minimum term").int().positive("Enter a minimum term"),
    maxTermMonths: z.number("Enter a maximum term").int().positive("Enter a maximum term"),
    minCreditScore: z.number("Enter a credit score").int().min(0).max(100, "Score must be 0–100"),
    interestRatePct: z.number("Enter an interest rate").positive("Enter an interest rate"),
  })
  .refine((v) => v.maxAmount >= v.minAmount, {
    message: "Maximum amount must be at least the minimum",
    path: ["maxAmount"],
  })
  .refine((v) => v.maxTermMonths >= v.minTermMonths, {
    message: "Maximum term must be at least the minimum",
    path: ["maxTermMonths"],
  })

export type ProductFormValues = z.infer<typeof productFormSchema>

export function productFormDefaults(product: LoanProduct | null): ProductFormValues {
  if (product) {
    return {
      name: product.name,
      description: product.description,
      minAmount: product.minAmount,
      maxAmount: product.maxAmount,
      minTermMonths: product.minTermMonths,
      maxTermMonths: product.maxTermMonths,
      minCreditScore: product.minCreditScore,
      interestRatePct: product.interestRatePct,
    }
  }
  return {
    name: "",
    description: "",
    minAmount: 0,
    maxAmount: 0,
    minTermMonths: 0,
    maxTermMonths: 0,
    minCreditScore: 0,
    interestRatePct: 0,
  }
}
