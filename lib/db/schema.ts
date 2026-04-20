import {
  pgTable, text, integer, boolean, timestamp, uuid,
  decimal, date, jsonb, uniqueIndex, index, primaryKey,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// ============================================================
// USERS
// ============================================================
export const users = pgTable('users', {
  id:               text('id').primaryKey(),
  email:            text('email').unique().notNull(),
  name:             text('name'),
  image:            text('image'),
  company_name:     text('company_name'),
  plan:             text('plan').default('free'),
  role:             text('role').default('user'),
  credits:          integer('credits').default(30).notNull(),
  credits_used:     integer('credits_used').default(0).notNull(),
  white_label_id:   uuid('white_label_id'),
  api_key_hash:     text('api_key_hash').unique(),
  api_key_last_four: text('api_key_last_four'),
  api_key_created_at: timestamp('api_key_created_at'),
  signup_source:    text('signup_source'),
  last_login_at:    timestamp('last_login_at'),
  emailVerified:    timestamp('emailVerified', { mode: 'date' }),
  email_verified:   boolean('email_verified').default(false),
  deleted_at:       timestamp('deleted_at'),
  created_at:       timestamp('created_at').defaultNow(),
  updated_at:       timestamp('updated_at').defaultNow(),
})

// ============================================================
// NEXTAUTH REQUIRED TABLES — columns must be camelCase for @auth/drizzle-adapter
// ============================================================
export const accounts = pgTable('accounts', {
  userId:            text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type:              text('type').notNull(),
  provider:          text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token:     text('refresh_token'),
  access_token:      text('access_token'),
  expires_at:        integer('expires_at'),
  token_type:        text('token_type'),
  scope:             text('scope'),
  id_token:          text('id_token'),
  session_state:     text('session_state'),
}, (t) => [
  primaryKey({ columns: [t.provider, t.providerAccountId] }),
])

export const sessions = pgTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId:       text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires:      timestamp('expires', { mode: 'date' }).notNull(),
})

export const verification_tokens = pgTable('verification_tokens', {
  identifier: text('identifier').notNull(),
  token:      text('token').notNull(),
  expires:    timestamp('expires', { mode: 'date' }).notNull(),
}, (t) => [
  uniqueIndex('verification_tokens_identifier_token_key').on(t.identifier, t.token),
])

// ============================================================
// TEAMS
// ============================================================
export const teams = pgTable('teams', {
  id:         uuid('id').primaryKey().defaultRandom(),
  name:       text('name').notNull(),
  plan:       text('plan').default('free'),
  credits:    integer('credits').default(0),
  owner_id:   text('owner_id').references(() => users.id),
  created_at: timestamp('created_at').defaultNow(),
})

export const team_members = pgTable('team_members', {
  id:        uuid('id').primaryKey().defaultRandom(),
  team_id:   uuid('team_id').references(() => teams.id, { onDelete: 'cascade' }),
  user_id:   text('user_id').references(() => users.id, { onDelete: 'cascade' }),
  role:      text('role').default('member'),
  joined_at: timestamp('joined_at').defaultNow(),
}, (t) => [
  uniqueIndex('team_members_team_id_user_id_key').on(t.team_id, t.user_id),
])

// ============================================================
// LEADS
// ============================================================
export const leads = pgTable('leads', {
  id:                  uuid('id').primaryKey().defaultRandom(),
  company_name:        text('company_name').notNull(),
  company_domain:      text('company_domain'),
  company_website:     text('company_website'),
  company_linkedin:    text('company_linkedin'),
  company_size:        text('company_size'),
  company_industry:    text('company_industry'),
  company_country:     text('company_country'),
  company_city:        text('company_city'),
  company_description: text('company_description'),
  person_name:         text('person_name'),
  person_title:        text('person_title'),
  person_linkedin:     text('person_linkedin'),
  person_email:        text('person_email'),
  email_verified:      boolean('email_verified').default(false),
  email_status:        text('email_status'),
  email_confidence:    integer('email_confidence'),
  source:              text('source'),
  source_url:          text('source_url'),
  scraped_at:          timestamp('scraped_at').defaultNow(),
  last_verified_at:    timestamp('last_verified_at'),
  cache_expires_at:    timestamp('cache_expires_at').default(sql`NOW() + INTERVAL '7 days'`),
  deleted_at:          timestamp('deleted_at'),
}, (t) => [
  index('idx_leads_domain').on(t.company_domain),
  index('idx_leads_email').on(t.person_email),
])

// ============================================================
// LEAD LISTS
// ============================================================
export const lead_lists = pgTable('lead_lists', {
  id:          uuid('id').primaryKey().defaultRandom(),
  user_id:     text('user_id').references(() => users.id, { onDelete: 'cascade' }),
  team_id:     uuid('team_id').references(() => teams.id),
  name:        text('name').notNull(),
  description: text('description'),
  total_leads: integer('total_leads').default(0),
  created_at:  timestamp('created_at').defaultNow(),
  updated_at:  timestamp('updated_at').defaultNow(),
})

export const lead_list_items = pgTable('lead_list_items', {
  id:         uuid('id').primaryKey().defaultRandom(),
  list_id:    uuid('list_id').references(() => lead_lists.id, { onDelete: 'cascade' }),
  lead_id:    uuid('lead_id').references(() => leads.id),
  status:     text('status').default('new'),
  notes:      text('notes'),
  added_at:   timestamp('added_at').defaultNow(),
  deleted_at: timestamp('deleted_at'),
}, (t) => [
  uniqueIndex('lead_list_items_list_id_lead_id_key').on(t.list_id, t.lead_id),
])

// ============================================================
// CREDITS & BILLING
// ============================================================
export const credit_transactions = pgTable('credit_transactions', {
  id:           uuid('id').primaryKey().defaultRandom(),
  user_id:      text('user_id').references(() => users.id),
  team_id:      uuid('team_id').references(() => teams.id),
  type:         text('type').notNull(),
  amount:       integer('amount').notNull(),
  description:  text('description'),
  reference_id: text('reference_id').unique(),
  created_at:   timestamp('created_at').defaultNow(),
})

export const subscriptions = pgTable('subscriptions', {
  id:                       uuid('id').primaryKey().defaultRandom(),
  user_id:                  text('user_id').references(() => users.id),
  provider:                 text('provider').notNull(),
  provider_subscription_id: text('provider_subscription_id').unique(),
  plan:                     text('plan').notNull(),
  status:                   text('status').notNull(),
  current_period_start:     timestamp('current_period_start'),
  current_period_end:       timestamp('current_period_end'),
  cancel_at_period_end:     boolean('cancel_at_period_end').default(false),
  created_at:               timestamp('created_at').defaultNow(),
})

// ============================================================
// COST SAFETY
// ============================================================
export const api_usage_logs = pgTable('api_usage_logs', {
  id:              uuid('id').primaryKey().defaultRandom(),
  api_name:        text('api_name').notNull(),
  endpoint:        text('endpoint'),
  credits_used:    integer('credits_used'),
  cost_usd:        decimal('cost_usd', { precision: 10, scale: 4 }),
  user_id:         text('user_id'),
  cache_hit:       boolean('cache_hit').default(false),
  response_time_ms: integer('response_time_ms'),
  success:         boolean('success').default(true),
  error_code:      text('error_code'),
  created_at:      timestamp('created_at').defaultNow(),
}, (t) => [
  index('idx_usage_created').on(t.created_at),
  index('idx_usage_user').on(t.user_id, t.created_at),
])

export const daily_api_spend = pgTable('daily_api_spend', {
  id:             uuid('id').primaryKey().defaultRandom(),
  date:           date('date').unique().notNull(),
  total_cost_usd: decimal('total_cost_usd', { precision: 12, scale: 4 }).default('0'),
  call_count:     integer('call_count').default(0),
  updated_at:     timestamp('updated_at').defaultNow(),
})

// ============================================================
// CACHES
// ============================================================
export const email_cache = pgTable('email_cache', {
  id:          uuid('id').primaryKey().defaultRandom(),
  email:       text('email').unique().notNull(),
  is_valid:    boolean('is_valid'),
  status:      text('status'),
  confidence:  integer('confidence'),
  verified_at: timestamp('verified_at').defaultNow(),
  expires_at:  timestamp('expires_at').default(sql`NOW() + INTERVAL '30 days'`),
})

// ============================================================
// EXPORTS
// ============================================================
export const export_jobs = pgTable('export_jobs', {
  id:            uuid('id').primaryKey().defaultRandom(),
  user_id:       text('user_id').references(() => users.id),
  list_id:       uuid('list_id').references(() => lead_lists.id),
  format:        text('format').notNull(),
  status:        text('status').default('pending'),
  row_count:     integer('row_count'),
  download_url:  text('download_url'),
  expires_at:    timestamp('expires_at'),
  error_message: text('error_message'),
  created_at:    timestamp('created_at').defaultNow(),
})

// ============================================================
// EMAIL DELIVERABILITY
// ============================================================
export const email_bounces = pgTable('email_bounces', {
  id:          uuid('id').primaryKey().defaultRandom(),
  email:       text('email').notNull(),
  bounce_type: text('bounce_type'),
  reason:      text('reason'),
  received_at: timestamp('received_at').defaultNow(),
}, (t) => [
  index('idx_bounces_email').on(t.email),
])

// ============================================================
// AUDIT + ABUSE
// ============================================================
export const audit_logs = pgTable('audit_logs', {
  id:         uuid('id').primaryKey().defaultRandom(),
  user_id:    text('user_id'),
  action:     text('action').notNull(),
  metadata:   jsonb('metadata'),
  ip_address: text('ip_address'),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow(),
}, (t) => [
  index('idx_audit_user').on(t.user_id, t.created_at),
])

// ============================================================
// FEATURE FLAGS
// ============================================================
export const feature_flags = pgTable('feature_flags', {
  key:             text('key').primaryKey(),
  enabled:         boolean('enabled').default(false),
  rollout_percent: integer('rollout_percent').default(0),
  description:     text('description'),
  updated_at:      timestamp('updated_at').defaultNow(),
})

// ============================================================
// SEARCH HISTORY
// ============================================================
export const search_history = pgTable('search_history', {
  id:            uuid('id').primaryKey().defaultRandom(),
  user_id:       text('user_id').references(() => users.id),
  query:         jsonb('query').notNull(),
  results_count: integer('results_count'),
  credits_used:  integer('credits_used'),
  created_at:    timestamp('created_at').defaultNow(),
})

// ============================================================
// WHITE LABEL (Business plan only)
// ============================================================
export const white_labels = pgTable('white_labels', {
  id:                      uuid('id').primaryKey().defaultRandom(),
  owner_user_id:           text('owner_user_id').references(() => users.id),
  brand_name:              text('brand_name').notNull(),
  brand_logo_url:          text('brand_logo_url'),
  brand_favicon_url:       text('brand_favicon_url'),
  primary_color:           text('primary_color').default('#7C3AED'),
  secondary_color:         text('secondary_color').default('#A78BFA'),
  custom_domain:           text('custom_domain').unique(),
  custom_support_email:    text('custom_support_email'),
  custom_footer_text:      text('custom_footer_text'),
  hide_leadhive_branding:  boolean('hide_leadhive_branding').default(false),
  is_active:               boolean('is_active').default(true),
  created_at:              timestamp('created_at').defaultNow(),
})

export const white_label_clients = pgTable('white_label_clients', {
  id:             uuid('id').primaryKey().defaultRandom(),
  white_label_id: uuid('white_label_id').references(() => white_labels.id),
  user_id:        text('user_id').references(() => users.id),
  plan:           text('plan').default('starter'),
  credits:        integer('credits').default(100),
  created_at:     timestamp('created_at').defaultNow(),
})
