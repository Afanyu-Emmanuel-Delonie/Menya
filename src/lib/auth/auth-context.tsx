"use client"

import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react"

import {
  DEMO_CODE,
  findUserByEmail,
  findUserByPhone,
  findUserById,
  formatPhoneDisplay,
  maskEmail,
  maskPhone,
  normalizePhone,
  upsertRuntimeUser,
  type AccountType,
  type DemoRole,
  type DemoUser,
} from "@/lib/auth/mock-users"
import { getPortalHome } from "@/lib/auth/portals"

export type SignedInUser = {
  id: string
  accountType: AccountType
  role: DemoRole
  name: string
  email?: string
  phone?: string
  institutionId?: string
  institutionName?: string
  groupId?: string
  groupName?: string
  pendingApproval?: boolean
  branchId?: string
  approvalLimitRwf?: number
  partnerOrgId?: string
}

export type RegisterFlow = "register_group" | "join_group" | "reset_pin"

type PendingAuth = {
  /** Set once an existing demo user has cleared step 1 (password or phone). */
  userId: string | null
  accountType: AccountType
  method: "password" | "phone"
  contact: string
  maskedContact: string
  flow: "login" | RegisterFlow
  draft: Record<string, string>
}

export type AuthStepResult =
  | { ok: true; portalHome?: string }
  | { ok: false; error: string; locked?: boolean }

type VerifyNext = "portal" | "pin" | "register_details" | "join_details"

const MAX_ATTEMPTS = 5
const STORAGE_KEY = "menya_demo_user"

function toSignedInUser(user: DemoUser): SignedInUser {
  return {
    id: user.id,
    accountType: user.accountType,
    role: user.role,
    name: user.name,
    email: user.email,
    phone: user.phone,
    institutionId: user.institutionId,
    institutionName: user.institutionName,
    groupId: user.groupId,
    groupName: user.groupName,
    pendingApproval: user.pendingApproval,
    branchId: user.branchId,
    approvalLimitRwf: user.approvalLimitRwf,
    partnerOrgId: user.partnerOrgId,
  }
}

type AuthContextValue = {
  user: SignedInUser | null
  isLoading: boolean
  pending: PendingAuth | null
  failedAttempts: number
  locked: boolean
  startPasswordSignIn: (email: string, password: string) => AuthStepResult
  startPhoneFlow: (phone: string, flow: RegisterFlow, draft?: Record<string, string>) => AuthStepResult
  setPendingDraft: (patch: Record<string, string>) => void
  resendCode: () => void
  verifyCode: (code: string) => AuthStepResult & { next?: VerifyNext }
  completePin: (pin: string, confirmPin?: string) => AuthStepResult
  clearPending: () => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SignedInUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [pending, setPending] = useState<PendingAuth | null>(null)
  const [failedAttempts, setFailedAttempts] = useState(0)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setUser(JSON.parse(raw) as SignedInUser)
    } catch {
      // ignore malformed/unavailable storage — treat as signed out
    } finally {
      setIsLoading(false)
    }
  }, [])

  const signIn = useCallback((demoUser: DemoUser) => {
    const signedIn = toSignedInUser(demoUser)
    setUser(signedIn)
    setFailedAttempts(0)
    setPending(null)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(signedIn))
    } catch {
      // storage unavailable — session just won't survive a refresh
    }
  }, [])

  const registerFailure = useCallback((error: string): AuthStepResult => {
    const next = failedAttempts + 1
    setFailedAttempts(next)
    if (next >= MAX_ATTEMPTS) return { ok: false, error, locked: true }
    return { ok: false, error }
  }, [failedAttempts])

  const startPasswordSignIn = useCallback((email: string, password: string): AuthStepResult => {
    if (failedAttempts >= MAX_ATTEMPTS) return { ok: false, error: "Too many attempts", locked: true }
    const match = findUserByEmail(email)
    if (!match || match.password !== password) {
      return registerFailure("Email or password is incorrect")
    }
    setFailedAttempts(0)
    setPending({
      userId: match.id,
      accountType: match.accountType,
      method: "password",
      contact: match.email ?? email,
      maskedContact: maskEmail(match.email ?? email),
      flow: "login",
      draft: {},
    })
    return { ok: true }
  }, [failedAttempts, registerFailure])

  const startPhoneFlow = useCallback(
    (phoneInput: string, flow: RegisterFlow, draft: Record<string, string> = {}): AuthStepResult => {
      const phone = normalizePhone(phoneInput)
      const existing = findUserByPhone(phone)

      if (flow === "reset_pin") {
        if (!existing) return { ok: false, error: "We couldn't find an account with that number" }
        setPending({
          userId: existing.id,
          accountType: existing.accountType,
          method: "phone",
          contact: phone,
          maskedContact: maskPhone(formatPhoneDisplay(phone)),
          flow,
          draft,
        })
        return { ok: true }
      }

      setPending({
        userId: null,
        accountType: "group",
        method: "phone",
        contact: phone,
        maskedContact: maskPhone(formatPhoneDisplay(phone)),
        flow,
        draft,
      })
      return { ok: true }
    },
    [],
  )

  const setPendingDraft = useCallback((patch: Record<string, string>) => {
    setPending((prev) => (prev ? { ...prev, draft: { ...prev.draft, ...patch } } : prev))
  }, [])

  const resendCode = useCallback(() => {
    // Demo code never changes — this just re-shows it.
  }, [])

  const verifyCode = useCallback(
    (code: string): AuthStepResult & { next?: VerifyNext } => {
      if (!pending) return { ok: false, error: "Session expired — start again" }
      if (failedAttempts >= MAX_ATTEMPTS) return { ok: false, error: "Too many attempts", locked: true }

      if (code !== DEMO_CODE) {
        return registerFailure("That code isn't right. Check the SMS and try again.")
      }
      setFailedAttempts(0)

      if (pending.flow === "login") {
        if (pending.method === "password") {
          const demoUser = findUserById(pending.userId!)
          if (!demoUser) return { ok: false, error: "Session expired — start again" }
          signIn(demoUser)
          return { ok: true, next: "portal", portalHome: getPortalHome(demoUser.accountType) }
        }
        return { ok: true, next: "pin" }
      }

      if (pending.flow === "reset_pin") return { ok: true, next: "pin" }
      if (pending.flow === "join_group") return { ok: true, next: "join_details" }
      return { ok: true, next: "register_details" }
    },
    [pending, failedAttempts, registerFailure, signIn],
  )

  const completePin = useCallback(
    (pin: string, confirmPin?: string): AuthStepResult => {
      if (!pending) return { ok: false, error: "Session expired — start again" }

      if (pending.flow === "login") {
        const demoUser = findUserById(pending.userId!)
        if (!demoUser) return { ok: false, error: "Session expired — start again" }
        if (demoUser.pin !== pin) return registerFailure("That PIN isn't right")
        signIn(demoUser)
        return { ok: true, portalHome: getPortalHome(demoUser.accountType) }
      }

      // Creating or resetting a PIN: both digit entries must match.
      if (confirmPin !== undefined && pin !== confirmPin) {
        return { ok: false, error: "PINs don't match — try again" }
      }

      if (pending.flow === "reset_pin") {
        const existing = findUserById(pending.userId!)
        if (!existing) return { ok: false, error: "Session expired — start again" }
        const updated: DemoUser = { ...existing, pin }
        upsertRuntimeUser(updated)
        signIn(updated)
        return { ok: true, portalHome: getPortalHome(updated.accountType) }
      }

      if (pending.flow === "register_group") {
        const id = `runtime-group-${pending.contact}`
        const created: DemoUser = {
          id,
          accountType: "group",
          role: "leader",
          name: pending.draft.leaderName || "New leader",
          phone: pending.contact,
          pin,
          groupId: id,
          groupName: pending.draft.groupName || "New savings group",
          pendingApproval: true,
        }
        upsertRuntimeUser(created)
        signIn(created)
        return { ok: true, portalHome: "/pending" }
      }

      if (pending.flow === "join_group") {
        const id = `runtime-member-${pending.contact}`
        const created: DemoUser = {
          id,
          accountType: "group",
          role: "member",
          name: pending.draft.name || "New member",
          phone: pending.contact,
          pin,
          groupId: "twiyubake-sg",
          groupName: "Twiyubake Savings Group",
        }
        upsertRuntimeUser(created)
        signIn(created)
        return { ok: true, portalHome: getPortalHome(created.accountType) }
      }

      return { ok: false, error: "Something went wrong — start again" }
    },
    [pending, registerFailure, signIn],
  )

  const clearPending = useCallback(() => setPending(null), [])

  const signOut = useCallback(() => {
    setUser(null)
    setPending(null)
    setFailedAttempts(0)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      pending,
      failedAttempts,
      locked: failedAttempts >= MAX_ATTEMPTS,
      startPasswordSignIn,
      startPhoneFlow,
      setPendingDraft,
      resendCode,
      verifyCode,
      completePin,
      clearPending,
      signOut,
    }),
    [
      user,
      isLoading,
      pending,
      failedAttempts,
      startPasswordSignIn,
      startPhoneFlow,
      setPendingDraft,
      resendCode,
      verifyCode,
      completePin,
      clearPending,
      signOut,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
