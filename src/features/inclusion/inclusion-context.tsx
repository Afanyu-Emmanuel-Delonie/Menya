"use client"

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

import { getAgreementsForPartner, getPartnerById } from "@/lib/data/data-sharing"
import { useAuth } from "@/lib/auth/use-auth"
import type { AgreementStatus, DataSharingAgreement, Partner } from "@/types/data-sharing"
import type { InstitutionKind } from "@/types/registration"

export type InclusionMode = "partner" | "internal"

export type InclusionOrg = {
  id: string
  name: string
  kind: InstitutionKind
}

export type LinkedOrg = InclusionOrg & {
  agreementId: string
  status: AgreementStatus
  expires: string | null
}

export type InclusionContextValue = {
  mode: InclusionMode
  /** "/inclusion" (partner) or "/bank/inclusion" / "/sacco/inclusion" (internal). */
  basePath: string
  /** True while a partner's agreements are still loading (never true for internal mode). */
  loading: boolean
  /** The partner organisation the signed-in user represents. Partner mode only. */
  partner: Partner | null
  /** The institution currently in view — the signed-in officer's own org (internal), or the org picked in the switcher (partner). Null when a partner has no org selected. */
  organisation: InclusionOrg | null
  /** The agreement backing `organisation`, for partner mode — drives pending/expiring/expired/revoked/declined banners. */
  activeAgreement: DataSharingAgreement | null
  /** Every agreement history entry for the currently viewed org, most recent first. Partner mode only. */
  agreementHistory: DataSharingAgreement[]
  /** One entry per linked org, for the switcher. Partner mode only (empty for internal). */
  linkedOrgs: LinkedOrg[]
  selectOrganisation: (orgId: string) => void
  permissions: {
    canManageProgrammes: boolean
    canRequestAccess: boolean
  }
}

const InclusionContext = createContext<InclusionContextValue | null>(null)

function selectionKey(partnerId: string) {
  return `menya_inclusion_selected_org_${partnerId}`
}

export function InclusionProvider({
  mode,
  type,
  children,
}: {
  mode: InclusionMode
  /** Required for mode "internal": which institution kind this officer belongs to. */
  type?: InstitutionKind
  children: ReactNode
}) {
  const { user } = useAuth()
  const [agreements, setAgreements] = useState<DataSharingAgreement[] | null>(null)
  const [selectedOrgId, setSelectedOrgIdState] = useState<string | null>(null)

  const partner = useMemo(
    () => (mode === "partner" && user?.partnerOrgId ? (getPartnerById(user.partnerOrgId) ?? null) : null),
    [mode, user]
  )

  useEffect(() => {
    if (mode !== "partner") return
    if (!partner) {
      setAgreements([])
      return
    }
    setAgreements(getAgreementsForPartner(partner.id))
  }, [mode, partner])

  useEffect(() => {
    if (mode !== "partner" || !partner) return
    try {
      const saved = window.localStorage.getItem(selectionKey(partner.id))
      if (saved) setSelectedOrgIdState(saved)
    } catch {
      // ignore — demo-only state
    }
  }, [mode, partner])

  const linkedOrgs: LinkedOrg[] = useMemo(() => {
    if (mode !== "partner" || !agreements) return []
    const mostRecentByOrg = new Map<string, DataSharingAgreement>()
    for (const a of agreements) {
      const existing = mostRecentByOrg.get(a.orgId)
      if (!existing || a.requestedAt > existing.requestedAt) mostRecentByOrg.set(a.orgId, a)
    }
    return [...mostRecentByOrg.values()].map((a) => ({
      id: a.orgId,
      name: a.orgName,
      kind: a.orgKind,
      agreementId: a.id,
      status: a.status,
      expires: a.expires,
    }))
  }, [mode, agreements])

  useEffect(() => {
    if (mode !== "partner" || selectedOrgId || linkedOrgs.length === 0) return
    const firstActive = linkedOrgs.find((o) => o.status === "active")
    setSelectedOrgIdState((firstActive ?? linkedOrgs[0]).id)
  }, [mode, linkedOrgs, selectedOrgId])

  function selectOrganisation(orgId: string) {
    setSelectedOrgIdState(orgId)
    if (!partner) return
    try {
      window.localStorage.setItem(selectionKey(partner.id), orgId)
    } catch {
      // ignore — demo-only state
    }
  }

  const organisation: InclusionOrg | null = useMemo(() => {
    if (mode === "internal") {
      if (!user?.institutionId || !type) return null
      return { id: user.institutionId, name: user.institutionName ?? "", kind: type }
    }
    const linked = linkedOrgs.find((o) => o.id === selectedOrgId)
    return linked ? { id: linked.id, name: linked.name, kind: linked.kind } : null
  }, [mode, user, type, linkedOrgs, selectedOrgId])

  const agreementHistory = useMemo(() => {
    if (mode !== "partner" || !agreements || !organisation) return []
    return agreements
      .filter((a) => a.orgId === organisation.id)
      .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
  }, [mode, agreements, organisation])

  const activeAgreement = agreementHistory[0] ?? null

  const permissions = useMemo(
    () => ({
      canManageProgrammes: mode === "internal",
      canRequestAccess: mode === "partner",
    }),
    [mode]
  )

  const basePath = mode === "partner" ? "/inclusion" : `/${type ?? "bank"}/inclusion`

  const value: InclusionContextValue = {
    mode,
    basePath,
    loading: mode === "partner" && agreements === null,
    partner,
    organisation,
    activeAgreement,
    agreementHistory,
    linkedOrgs,
    selectOrganisation,
    permissions,
  }

  return <InclusionContext.Provider value={value}>{children}</InclusionContext.Provider>
}

export function useInclusionContext(): InclusionContextValue {
  const ctx = useContext(InclusionContext)
  if (!ctx) throw new Error("useInclusionContext must be used within InclusionProvider")
  return ctx
}
