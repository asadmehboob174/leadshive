'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Search, SearchX, Zap, ChevronDown, ChevronUp, BookmarkPlus } from 'lucide-react'
import { SearchSchema, type SearchParams } from '@/lib/schemas/search'
import { PLANS, calculateSearchCost } from '@/config/plans'
import type { SearchResponse, Lead } from '@/types/lead'
import { CreditsEstimator } from '@/components/credits/credits-estimator'
import { LeadsTable } from '@/components/leads/leads-table'
import { SaveToListModal } from '@/components/leads/save-to-list-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MultiSelect } from '@/components/ui/multi-select'

// ─── Static options ────────────────────────────────────────────────────────────

const INDUSTRIES = [
  'Cleaning Services',
  'Hospitality & Hotels',
  'Manufacturing',
  'Healthcare & Medical',
  'Construction',
  'Food & Beverage',
  'Logistics & Transport',
  'IT Services',
  'Retail',
  'Real Estate',
]

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'AE', name: 'UAE' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'BE', name: 'Belgium' },
]

const JOB_TITLES = [
  'Procurement Manager',
  'Purchasing Director',
  'Operations Manager',
  'Facilities Manager',
  'Supply Chain Manager',
  'CEO',
  'General Manager',
  'Managing Director',
]

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'] as const

// ─── Animation variants ─────────────────────────────────────────────────────────

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

// ─── Helper ────────────────────────────────────────────────────────────────────


// ─── Main component ─────────────────────────────────────────────────────────────

type Props = {
  plan: string
  initialCredits: number
}

export function SearchView({ plan, initialCredits }: Props) {
  const planConfig = PLANS[plan as keyof typeof PLANS] ?? PLANS.free
  const maxLeads = planConfig.maxLeadsPerSearch

  const [credits, setCredits] = useState(initialCredits)
  const [leads, setLeads] = useState<Lead[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [fromCache, setFromCache] = useState(false)
  const [findingEmailIndex, setFindingEmailIndex] = useState<number | null>(null)
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(new Set())
  const [saveModalOpen, setSaveModalOpen] = useState(false)

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SearchParams>({
    resolver: zodResolver(SearchSchema),
    defaultValues: {
      industry: [],
      country: [],
      jobTitles: [],
      companySize: [],
      keywords: '',
      // Send every source the plan allows — lets the backend pick the best mix
      // (Apollo bulk activates on Growth+ when 'website' is in the list).
      sources: [...planConfig.sources] as SearchParams['sources'],
      limit: Math.min(10, maxLeads),
      engine: 'apollo',
      researchMode: false,
    },
  })

  const [limit, researchMode] = watch([
    'limit',
    'researchMode',
  ])

  const cost = calculateSearchCost({
    leadsCount: limit,
    researchMode,
  })

  const searchMutation = useMutation({
    mutationFn: async (data: SearchParams) => {
      const res = await fetch('/api/leads/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Search failed' }))
        throw new Error((err as { error: string }).error ?? 'Search failed')
      }
      return res.json() as Promise<SearchResponse>
    },
    onSuccess: (data) => {
      setLeads(data.leads)
      setCredits(data.creditsRemaining)
      setFromCache(data.fromCache)
      setHasSearched(true)
      setSelectedIndexes(new Set())
      if (data.fromCache) {
        toast.info(`${data.leads.length} results from cache — 0 credits used`)
      } else {
        toast.success(`Found ${data.leads.length} leads — ${data.creditsUsed} credits used`)
      }
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })

  const handleFindEmail = async (lead: Lead, index: number) => {
    if (!lead.company_domain) return
    setFindingEmailIndex(index)
    try {
      const res = await fetch('/api/leads/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          lead, 
          targetIndustry: watch('industry'), 
          targetJobTitles: watch('jobTitles') 
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error((data as { error: string }).error ?? 'Deep enrichment failed')
        return
      }
      
      if (!data.lead) {
        toast.error('Grok rejected this lead after analyzing their website.')
      } else {
        toast.success(`Lead enriched via Firecrawl!`)
      }

      setLeads((prev) =>
        prev.map((l, i) =>
          i === index
            ? (data.lead || { ...l, email_status: 'invalid' }) // Mark invalid if rejected
            : l,
        ),
      )
      setCredits(data.creditsRemaining)
    } catch {
      toast.error('Failed to run deep enrichment')
    } finally {
      setFindingEmailIndex(null)
    }
  }

  const onSubmit = (data: SearchParams) => searchMutation.mutate(data)

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="flex flex-col lg:flex-row gap-6 p-6 min-h-full"
    >
      {/* ── Search Form Panel ── */}
      <Card className="lg:w-80 shrink-0 h-fit lg:sticky lg:top-6 p-0 gap-0">
        <div className="relative overflow-hidden border-b border-violet-200/60"
          style={{ background: 'linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#faf5ff 100%)' }}
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle,#7c3aed,transparent)' }} />
          <CardHeader className="pb-4 pt-4 relative z-10">
            <CardTitle className="text-base flex items-center gap-2 text-violet-900">
              <Search className="h-4 w-4 text-violet-600" />
              Search Filters
            </CardTitle>
          </CardHeader>
        </div>
        <CardContent className="pt-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* --- SECTION: Core Targeting --- */}
            <div className="space-y-4">
              <Controller
                name="industry"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Industry *</Label>
                    <MultiSelect
                      options={INDUSTRIES.map(i => ({ label: i, value: i }))}
                      selected={field.value}
                      onChange={field.onChange}
                      placeholder="Select industries..."
                    />
                    {errors.industry?.message && (
                      <p className="text-xs text-destructive">{errors.industry.message as string}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="country"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Country *</Label>
                    <MultiSelect
                      options={COUNTRIES.map(c => ({ label: c.name, value: c.code }))}
                      selected={field.value}
                      onChange={field.onChange}
                      placeholder="Select countries..."
                    />
                    {errors.country?.message && (
                      <p className="text-xs text-destructive">{errors.country.message as string}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="jobTitles"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Job Title <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <MultiSelect
                      options={JOB_TITLES.map(j => ({ label: j, value: j }))}
                      selected={field.value ?? []}
                      onChange={field.onChange}
                      placeholder="Select job titles..."
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Leave blank to find any available contact at the company.
                    </p>
                    {errors.jobTitles?.message && (
                      <p className="text-xs text-destructive">{errors.jobTitles.message as string}</p>
                    )}
                  </div>
                )}
              />
            </div>

            {/* --- SECTION: Advanced --- */}
            <div className="pt-2">
              <details className="group">
                <summary className="text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors list-none flex items-center justify-between pb-1">
                  Advanced Filters
                  <ChevronDown className="h-3.5 w-3.5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="pt-3 space-y-4">
                  <Controller
                    name="companySize"
                    control={control}
                    render={({ field }) => (
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Company Size</Label>
                        <MultiSelect
                          options={COMPANY_SIZES.map(s => ({ label: s, value: s }))}
                          selected={field.value ?? []}
                          onChange={field.onChange}
                          placeholder="Select company size..."
                        />
                      </div>
                    )}
                  />

                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Keywords</Label>
                    <Controller
                      name="keywords"
                      control={control}
                      render={({ field }) => (
                        <Input
                          placeholder="e.g. export, ISO certified"
                          {...field}
                          value={field.value ?? ''}
                          className="text-sm"
                        />
                      )}
                    />
                  </div>
                </div>
              </details>
            </div>

            {/* --- SECTION: Settings (Tinted Box) --- */}
            <div className="bg-muted/40 p-4 rounded-xl space-y-4 border border-border/50">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Search Engine</Label>
                <Controller
                  name="engine"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(v) => field.onChange(v)}
                    >
                      <SelectTrigger className="text-sm bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="apollo">Apollo (Recommended)</SelectItem>
                        <SelectItem value="linkedin">LinkedIn (Apify + Prospeo)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Max Results</Label>
                <Controller
                  name="limit"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <SelectTrigger className="text-sm bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 10, 25, 50, 100, 250]
                          .filter((n) => n <= maxLeads)
                          .map((n) => (
                            <SelectItem key={n} value={String(n)}>
                              {n} leads
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {maxLeads < 250 && (
                  <p className="text-[10px] text-muted-foreground">
                    Max {maxLeads} on {planConfig.name} plan. <a href="/credits" className="text-primary hover:underline">Upgrade</a>
                  </p>
                )}
              </div>

              <Controller
                name="researchMode"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col space-y-1.5 pt-2 border-t border-border/50">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="researchMode"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Deep Research
                      </Label>
                      <Switch
                        id="researchMode"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      +1 cr/lead. Scrapes website via Firecrawl & uses Grok AI. Capped at 5 results.
                    </p>
                  </div>
                )}
              />
            </div>

            {/* Credits Estimator */}
            <CreditsEstimator
              leadsCount={limit}
              researchMode={researchMode}
              currentCredits={credits}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={searchMutation.isPending || credits < cost}
            >
              {searchMutation.isPending ? (
                'Searching…'
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search Leads
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Results Panel ── */}
      <div className="flex-1 min-w-0 space-y-4">
        {searchMutation.isPending && (
          <Card>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-5/6" />
            </CardContent>
          </Card>
        )}

        <AnimatePresence mode="wait">
          {!searchMutation.isPending && hasSearched && leads.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <Card className="overflow-hidden shadow-sm">
                <div className="bg-gradient-to-r from-muted/50 to-muted/10 p-4 border-b flex items-center justify-between gap-3 flex-wrap">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold">
                      {leads.length} lead{leads.length !== 1 ? 's' : ''} found
                      {selectedIndexes.size > 0 && (
                        <span className="text-primary font-medium ml-1.5">
                          · {selectedIndexes.size} selected
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      Engine: <Badge variant="outline" className="text-[10px] uppercase font-mono">{watch('engine')}</Badge> 
                      {fromCache && (
                        <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20">
                          <Zap className="h-3 w-3 mr-1" />
                          Cached
                        </Badge>
                      )}
                    </p>
                  </div>
                  
                  <Button
                    size="sm"
                    variant={selectedIndexes.size > 0 ? 'default' : 'secondary'}
                    className={selectedIndexes.size > 0 ? 'shadow-md shadow-primary/20' : ''}
                    onClick={() => setSaveModalOpen(true)}
                    disabled={selectedIndexes.size === 0}
                  >
                    <BookmarkPlus className="h-4 w-4 mr-1.5" />
                    {selectedIndexes.size > 0
                      ? `Save ${selectedIndexes.size} Selected`
                      : 'Save Leads'}
                  </Button>
                </div>
                
                <LeadsTable
                  leads={leads}
                  onFindEmail={handleFindEmail}
                  findingEmailIndex={findingEmailIndex}
                  selected={selectedIndexes}
                  onSelectionChange={setSelectedIndexes}
                />
              </Card>

              <SaveToListModal
                open={saveModalOpen}
                onOpenChange={setSaveModalOpen}
                leads={Array.from(selectedIndexes).map((i) => leads[i])}
              />
            </motion.div>
          )}

          {!searchMutation.isPending && hasSearched && leads.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <SearchX className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No leads found</h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                Try broader industry keywords, different countries, or fewer job title filters.
              </p>
              <Button variant="outline" onClick={() => setHasSearched(false)}>
                Adjust Filters
              </Button>
            </motion.div>
          )}

          {!hasSearched && !searchMutation.isPending && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">Ready to find leads</h3>
              <p className="text-muted-foreground max-w-sm">
                Select your target industry, country, and job title, then click Search.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
