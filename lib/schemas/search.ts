import { z } from 'zod'

export const SearchSchema = z.object({
  industry:        z.array(z.string().min(1)).min(1).max(10),
  country:         z.array(z.string().length(2)).min(1).max(20),
  jobTitles:       z.array(z.string().min(2)).max(10).optional().default([]),
  companySize:     z.array(z.enum(['1-10', '11-50', '51-200', '201-500', '500+'])).optional(),
  keywords:        z.string().max(200).optional(),
  sources:         z.array(z.enum(['google', 'directory', 'linkedin', 'website'])).min(1),
  engine:          z.enum(['apollo', 'linkedin']).default('apollo'),
  researchMode:    z.boolean().default(false),
  limit:           z.number().int().min(1).max(250),
})

export type SearchParams = z.infer<typeof SearchSchema>
