export type ProductRecommendationInput = {
  minAmount: number
  maxAmount: number
  minTermMonths: number
  maxTermMonths: number
  minCreditScore: number
  interestRatePct: number
}

export type ProductRecommendation = {
  verdict: "good_fit" | "needs_adjustment"
  message: string
}

export function getProductRecommendation(input: ProductRecommendationInput): ProductRecommendation {
  if (input.interestRatePct > 20) {
    return {
      verdict: "needs_adjustment",
      message: "This rate is higher than similar products. It may put off customers who'd otherwise qualify.",
    }
  }
  if (input.minCreditScore > 65) {
    return {
      verdict: "needs_adjustment",
      message: "A minimum score this high will exclude many customers who repay reliably but score lower.",
    }
  }
  if (input.maxAmount - input.minAmount > 3_000_000) {
    return {
      verdict: "needs_adjustment",
      message: "This amount range is wide. Narrowing it would let pricing match risk more closely.",
    }
  }
  if (input.minTermMonths >= input.maxTermMonths) {
    return {
      verdict: "needs_adjustment",
      message: "The term range is too narrow to give customers a meaningful choice.",
    }
  }
  return {
    verdict: "good_fit",
    message: "This looks well matched to your customers' current scores and repayment patterns.",
  }
}
