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

export type AiProductSuggestion = {
  id: string
  name: string
  description: string
  rationale: string
  minAmount: number
  maxAmount: number
  minTermMonths: number
  maxTermMonths: number
  minCreditScore: number
  interestRatePct: number
}

const bankSuggestions: AiProductSuggestion[] = [
  {
    id: "ai-bank-1",
    name: "Salary Advance",
    description: "A short-term advance for salaried customers to cover expenses before their next pay date.",
    rationale: "Your customer base shows a cluster of mid-score salaried workers with regular inflows — a salary advance fills a gap none of your current products cover.",
    minAmount: 20000,
    maxAmount: 200000,
    minTermMonths: 1,
    maxTermMonths: 3,
    minCreditScore: 45,
    interestRatePct: 14,
  },
  {
    id: "ai-bank-2",
    name: "Women Entrepreneur Loan",
    description: "Targeted financing for women-owned small businesses with strong MoMo transaction history.",
    rationale: "Inclusion data shows women entrepreneurs are underserved relative to their repayment reliability. This product targets that gap directly.",
    minAmount: 100000,
    maxAmount: 1000000,
    minTermMonths: 6,
    maxTermMonths: 18,
    minCreditScore: 50,
    interestRatePct: 15,
  },
  {
    id: "ai-bank-3",
    name: "Home Improvement Loan",
    description: "Medium-term financing for customers improving or expanding their home.",
    rationale: "Customers with high savings consistency and no current loan are a strong fit for a longer-term product — home improvement is the most common stated use.",
    minAmount: 300000,
    maxAmount: 3000000,
    minTermMonths: 12,
    maxTermMonths: 36,
    minCreditScore: 60,
    interestRatePct: 16,
  },
]

const saccoSuggestions: AiProductSuggestion[] = [
  {
    id: "ai-sacco-1",
    name: "Harvest Advance",
    description: "A short advance to cover input costs before harvest, repaid once crops are sold.",
    rationale: "Seasonal income patterns in your member data show a financing gap at planting time that your current Agri Loan doesn't fully cover.",
    minAmount: 15000,
    maxAmount: 150000,
    minTermMonths: 2,
    maxTermMonths: 5,
    minCreditScore: 35,
    interestRatePct: 12,
  },
  {
    id: "ai-sacco-2",
    name: "Youth Business Loan",
    description: "Starter financing for members under 35 launching or growing a small business.",
    rationale: "A significant share of your members are young adults with thin credit histories but strong group savings records — a lower-barrier product would serve them well.",
    minAmount: 50000,
    maxAmount: 400000,
    minTermMonths: 6,
    maxTermMonths: 18,
    minCreditScore: 30,
    interestRatePct: 13,
  },
  {
    id: "ai-sacco-3",
    name: "Medical Emergency Loan",
    description: "Fast-disbursed loan for unexpected medical costs, available to members in good standing.",
    rationale: "Medical expenses are the top reason members withdraw savings early. A dedicated product would protect long-term savings while meeting urgent needs.",
    minAmount: 10000,
    maxAmount: 250000,
    minTermMonths: 1,
    maxTermMonths: 6,
    minCreditScore: 30,
    interestRatePct: 11,
  },
]

export function getAiProductSuggestions(
  kind: "bank" | "sacco",
  existingNames: string[]
): AiProductSuggestion[] {
  const pool = kind === "bank" ? bankSuggestions : saccoSuggestions
  return pool.filter((s) => !existingNames.some((n) => n.toLowerCase() === s.name.toLowerCase()))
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
