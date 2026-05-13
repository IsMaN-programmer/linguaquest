export const TRIAL_DAYS = 7
export const FREE_THEME_COUNT = 3
export const DEVICE_ID_KEY = 'linguaquest_device_id'
export const DEVICE_TRIAL_LOCK_KEY = 'linguaquest_device_trial_lock'

const DAY_MS = 24 * 60 * 60 * 1000

export const PRO_PLANS = {
  month: {
    id: 'month',
    label: '1 месяц',
    price: 700,
    days: 30,
  },
  halfYear: {
    id: 'halfYear',
    label: '6 месяцев',
    price: 3500,
    days: 183,
  },
  year: {
    id: 'year',
    label: '12 месяцев',
    price: 5500,
    days: 365,
  },
}

export const createTrialSubscription = (now = new Date()) => {
  const startedAt = new Date(now)
  const trialEndsAt = new Date(startedAt.getTime() + TRIAL_DAYS * DAY_MS)

  return {
    trialStartedAt: startedAt.toISOString(),
    trialEndsAt: trialEndsAt.toISOString(),
    proPlan: null,
    proStartedAt: null,
    proEndsAt: null,
  }
}

const safeJsonParse = (value) => {
  if (!value) return null
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

const generateFallbackId = () => {
  const randomPart = Math.random().toString(36).slice(2)
  const timePart = Date.now().toString(36)
  return `device_${timePart}_${randomPart}`
}

export const getOrCreateDeviceId = () => {
  const stored = localStorage.getItem(DEVICE_ID_KEY)
  if (stored) return stored

  const generated = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : generateFallbackId()
  localStorage.setItem(DEVICE_ID_KEY, generated)
  return generated
}

export const setDeviceTrialLockLocal = (trialLock) => {
  if (!trialLock?.trialStartedAt || !trialLock?.trialEndsAt) return null
  const normalized = {
    trialStartedAt: new Date(trialLock.trialStartedAt).toISOString(),
    trialEndsAt: new Date(trialLock.trialEndsAt).toISOString(),
  }
  localStorage.setItem(DEVICE_TRIAL_LOCK_KEY, JSON.stringify(normalized))
  return normalized
}

export const getDeviceTrialLockLocal = () => {
  const parsed = safeJsonParse(localStorage.getItem(DEVICE_TRIAL_LOCK_KEY))
  if (!parsed?.trialStartedAt || !parsed?.trialEndsAt) return null

  return {
    trialStartedAt: new Date(parsed.trialStartedAt).toISOString(),
    trialEndsAt: new Date(parsed.trialEndsAt).toISOString(),
  }
}

export const ensureDeviceTrialLockLocal = (now = new Date()) => {
  const existing = getDeviceTrialLockLocal()
  if (existing) return existing
  return setDeviceTrialLockLocal(createTrialSubscription(now))
}

export const applyDeviceTrialToSubscription = (subscription, trialLock) => {
  const safeSubscription = ensureSubscription(subscription)
  if (!trialLock?.trialStartedAt || !trialLock?.trialEndsAt) {
    return safeSubscription
  }

  return {
    ...safeSubscription,
    trialStartedAt: new Date(trialLock.trialStartedAt).toISOString(),
    trialEndsAt: new Date(trialLock.trialEndsAt).toISOString(),
  }
}

export const ensureSubscription = (subscription, now = new Date()) => {
  if (!subscription || !subscription.trialStartedAt || !subscription.trialEndsAt) {
    return createTrialSubscription(now)
  }

  return {
    trialStartedAt: subscription.trialStartedAt,
    trialEndsAt: subscription.trialEndsAt,
    proPlan: subscription.proPlan || null,
    proStartedAt: subscription.proStartedAt || null,
    proEndsAt: subscription.proEndsAt || null,
  }
}

export const getSubscriptionStatus = (subscription, now = new Date()) => {
  const safe = ensureSubscription(subscription, now)
  const nowTs = new Date(now).getTime()
  const trialEndsTs = new Date(safe.trialEndsAt).getTime()
  const proEndsTs = safe.proEndsAt ? new Date(safe.proEndsAt).getTime() : 0

  const isProActive = proEndsTs > nowTs
  const isTrialActive = !isProActive && trialEndsTs > nowTs
  const isTrialExpired = !isProActive && !isTrialActive

  const timeLeftMs = isProActive ? proEndsTs - nowTs : isTrialActive ? trialEndsTs - nowTs : 0
  const daysLeft = Math.max(0, Math.ceil(timeLeftMs / DAY_MS))

  return {
    ...safe,
    tier: isProActive ? 'pro' : isTrialActive ? 'trial' : 'free',
    isProActive,
    isTrialActive,
    isTrialExpired,
    canUseAllThemes: isProActive,
    canUsePremiumVoices: isProActive || isTrialActive,
    canUseAIScoring: isProActive || isTrialActive,
    daysLeft,
  }
}

export const getAccessibleThemeIds = (themes, subscriptionStatus) => {
  if (subscriptionStatus?.isProActive) {
    return themes.map(theme => theme.id)
  }

  return themes.slice(0, FREE_THEME_COUNT).map(theme => theme.id)
}

export const addProSubscriptionPeriod = (subscription, planId, now = new Date()) => {
  const plan = PRO_PLANS[planId]
  if (!plan) {
    throw new Error(`Неизвестный тариф: ${planId}`)
  }

  const safe = ensureSubscription(subscription, now)
  const nowTs = new Date(now).getTime()
  const currentProEndsTs = safe.proEndsAt ? new Date(safe.proEndsAt).getTime() : 0
  const startTs = currentProEndsTs > nowTs ? currentProEndsTs : nowTs
  const proEndsAt = new Date(startTs + plan.days * DAY_MS).toISOString()

  return {
    ...safe,
    proPlan: planId,
    proStartedAt: new Date(startTs).toISOString(),
    proEndsAt,
  }
}
