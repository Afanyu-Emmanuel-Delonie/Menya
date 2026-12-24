import type { LoanProduct } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"

function storageKey(institutionId: string) {
  return `menya_loan_products_${institutionId}`
}

const defaultProducts: Record<InstitutionKind, LoanProduct[]> = {
  bank: [
    {
      id: "prod-bk-emergency",
      name: "Emergency Loan",
      description: "A short-term loan for unplanned costs, repaid over a few months.",
      minAmount: 20000,
      maxAmount: 300000,
      minTermMonths: 1,
      maxTermMonths: 6,
      minCreditScore: 40,
      interestRatePct: 18,
      status: "active",
    },
    {
      id: "prod-bk-business",
      name: "Business Growth Loan",
      description: "For customers growing a small business, backed by steady MoMo or banking activity.",
      minAmount: 200000,
      maxAmount: 2000000,
      minTermMonths: 6,
      maxTermMonths: 24,
      minCreditScore: 55,
      interestRatePct: 16,
      status: "active",
    },
    {
      id: "prod-bk-asset",
      name: "Asset Finance",
      description: "Financing for equipment or assets, with the asset itself as security.",
      minAmount: 500000,
      maxAmount: 5000000,
      minTermMonths: 12,
      maxTermMonths: 36,
      minCreditScore: 65,
      interestRatePct: 15,
      status: "active",
    },
  ],
  sacco: [
    {
      id: "prod-sc-agri",
      name: "Agri Loan",
      description: "For members farming or raising livestock, timed around the planting season.",
      minAmount: 30000,
      maxAmount: 500000,
      minTermMonths: 3,
      maxTermMonths: 12,
      minCreditScore: 40,
      interestRatePct: 14,
      status: "active",
    },
    {
      id: "prod-sc-school",
      name: "School Fees Loan",
      description: "Helps members cover school fees at the start of each term.",
      minAmount: 20000,
      maxAmount: 300000,
      minTermMonths: 1,
      maxTermMonths: 4,
      minCreditScore: 35,
      interestRatePct: 12,
      status: "active",
    },
    {
      id: "prod-sc-emergency",
      name: "Emergency Loan",
      description: "A short-term loan for unplanned costs, repaid over a few months.",
      minAmount: 10000,
      maxAmount: 200000,
      minTermMonths: 1,
      maxTermMonths: 6,
      minCreditScore: 30,
      interestRatePct: 15,
      status: "active",
    },
  ],
}

function readAll(institutionId: string, kind: InstitutionKind): LoanProduct[] {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    if (raw) return JSON.parse(raw) as LoanProduct[]
  } catch {
    // fall through to defaults
  }
  const seeded = defaultProducts[kind]
  writeAll(institutionId, seeded)
  return seeded
}

function writeAll(institutionId: string, products: LoanProduct[]) {
  try {
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify(products))
  } catch {
    // ignore — demo-only state
  }
}

export function getProducts(institutionId: string, kind: InstitutionKind): LoanProduct[] {
  return readAll(institutionId, kind)
}

export function addProduct(institutionId: string, kind: InstitutionKind, product: Omit<LoanProduct, "id">) {
  const all = readAll(institutionId, kind)
  const withId: LoanProduct = { ...product, id: `prod-${Date.now()}` }
  writeAll(institutionId, [...all, withId])
  return withId
}

/** A Loan Officer proposing a new product: goes live only once an Admin approves it. */
export function proposeProduct(
  institutionId: string,
  kind: InstitutionKind,
  product: Omit<LoanProduct, "id" | "status">,
  proposedBy: string,
  aiRecommendation: string
) {
  const all = readAll(institutionId, kind)
  const withId: LoanProduct = {
    ...product,
    id: `prod-${Date.now()}`,
    status: "pending_approval",
    proposedBy,
    aiRecommendation,
  }
  writeAll(institutionId, [...all, withId])
  return withId
}

export function approveProduct(institutionId: string, kind: InstitutionKind, id: string) {
  const all = readAll(institutionId, kind)
  writeAll(institutionId, all.map((p) => (p.id === id ? { ...p, status: "active", reviewNote: undefined } : p)))
}

export function rejectProduct(institutionId: string, kind: InstitutionKind, id: string, reviewNote: string) {
  const all = readAll(institutionId, kind)
  writeAll(institutionId, all.map((p) => (p.id === id ? { ...p, status: "rejected", reviewNote } : p)))
}

export function updateProduct(
  institutionId: string,
  kind: InstitutionKind,
  id: string,
  patch: Partial<Omit<LoanProduct, "id">>
) {
  const all = readAll(institutionId, kind)
  writeAll(institutionId, all.map((p) => (p.id === id ? { ...p, ...patch } : p)))
}

export function toggleProductStatus(institutionId: string, kind: InstitutionKind, id: string) {
  const all = readAll(institutionId, kind)
  writeAll(
    institutionId,
    all.map((p) => (p.id === id ? { ...p, status: p.status === "active" ? "paused" : "active" } : p))
  )
}

export function removeProduct(institutionId: string, kind: InstitutionKind, id: string) {
  const all = readAll(institutionId, kind)
  writeAll(institutionId, all.filter((p) => p.id !== id))
}
