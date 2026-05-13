const express = require('express')
const axios = require('axios')
const { randomUUID } = require('crypto')
const { pool } = require('../config/database')

const router = express.Router()

const DAY_MS = 24 * 60 * 60 * 1000
const TRIAL_DAYS = 7
const PRO_PLANS = {
  month: { id: 'month', price: 700, days: 30 },
  halfYear: { id: 'halfYear', price: 3500, days: 183 },
  year: { id: 'year', price: 5500, days: 365 },
}

let ensureTablesPromise = null

const normalizeEmail = (email) => String(email || '').trim().toLowerCase()
const isValidGmail = (email) => /^[a-z0-9._%+-]+@gmail\.com$/i.test(email)
const toIso = (value) => (value ? new Date(value).toISOString() : null)
const isYooKassaConfigured = () => Boolean(process.env.YOOKASSA_SHOP_ID && process.env.YOOKASSA_SECRET_KEY)

const getYooKassaClient = () => axios.create({
  baseURL: 'https://api.yookassa.ru/v3',
  auth: {
    username: process.env.YOOKASSA_SHOP_ID,
    password: process.env.YOOKASSA_SECRET_KEY,
  },
  timeout: 15000,
})

const ensureTables = async () => {
  if (!ensureTablesPromise) {
    ensureTablesPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS device_trial_locks (
          device_id VARCHAR(128) PRIMARY KEY,
          trial_started_at TIMESTAMP NOT NULL,
          trial_ends_at TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS user_subscriptions (
          id SERIAL PRIMARY KEY,
          user_email VARCHAR(255) UNIQUE NOT NULL,
          trial_started_at TIMESTAMP NOT NULL,
          trial_ends_at TIMESTAMP NOT NULL,
          pro_plan VARCHAR(20),
          pro_started_at TIMESTAMP,
          pro_ends_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS subscription_payments (
          payment_id VARCHAR(128) PRIMARY KEY,
          user_email VARCHAR(255) NOT NULL,
          device_id VARCHAR(128),
          plan_id VARCHAR(20) NOT NULL,
          amount NUMERIC(10,2) NOT NULL,
          currency VARCHAR(10) NOT NULL DEFAULT 'RUB',
          status VARCHAR(30) NOT NULL,
          idempotence_key VARCHAR(128),
          metadata JSONB,
          paid_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      await pool.query('CREATE INDEX IF NOT EXISTS idx_subscription_payments_user_email ON subscription_payments(user_email)')
      await pool.query('CREATE INDEX IF NOT EXISTS idx_subscription_payments_status ON subscription_payments(status)')
    })()
  }

  return ensureTablesPromise
}

const getSubscriptionPayload = (row) => ({
  trialStartedAt: toIso(row.trial_started_at),
  trialEndsAt: toIso(row.trial_ends_at),
  proPlan: row.pro_plan || null,
  proStartedAt: toIso(row.pro_started_at),
  proEndsAt: toIso(row.pro_ends_at),
})

const ensureDeviceTrialLock = async (deviceId) => {
  await ensureTables()

  const now = new Date()
  const trialEndsAt = new Date(now.getTime() + TRIAL_DAYS * DAY_MS)
  await pool.query(
    `INSERT INTO device_trial_locks (device_id, trial_started_at, trial_ends_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (device_id) DO NOTHING`,
    [deviceId, now.toISOString(), trialEndsAt.toISOString()]
  )

  const result = await pool.query(
    'SELECT device_id, trial_started_at, trial_ends_at FROM device_trial_locks WHERE device_id = $1',
    [deviceId]
  )

  return result.rows[0]
}

const ensureUserSubscription = async (email, deviceLock) => {
  await ensureTables()

  const result = await pool.query(
    `INSERT INTO user_subscriptions (user_email, trial_started_at, trial_ends_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_email) DO UPDATE
     SET trial_started_at = LEAST(user_subscriptions.trial_started_at, EXCLUDED.trial_started_at),
         trial_ends_at = LEAST(user_subscriptions.trial_ends_at, EXCLUDED.trial_ends_at),
         updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [email, deviceLock.trial_started_at, deviceLock.trial_ends_at]
  )

  return result.rows[0]
}

const extendProSubscription = async (email, planId) => {
  const plan = PRO_PLANS[planId]
  if (!plan) {
    throw new Error(`Неизвестный тариф: ${planId}`)
  }

  const currentResult = await pool.query('SELECT * FROM user_subscriptions WHERE user_email = $1', [email])
  if (currentResult.rows.length === 0) {
    throw new Error('Подписка пользователя не найдена')
  }

  const current = currentResult.rows[0]
  const nowTs = Date.now()
  const currentProEndsTs = current.pro_ends_at ? new Date(current.pro_ends_at).getTime() : 0
  const startTs = currentProEndsTs > nowTs ? currentProEndsTs : nowTs
  const endTs = startTs + plan.days * DAY_MS

  const updatedResult = await pool.query(
    `UPDATE user_subscriptions
     SET pro_plan = $1,
         pro_started_at = $2,
         pro_ends_at = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE user_email = $4
     RETURNING *`,
    [plan.id, new Date(startTs).toISOString(), new Date(endTs).toISOString(), email]
  )

  return updatedResult.rows[0]
}

const getPaymentRow = async (paymentId) => {
  const result = await pool.query('SELECT * FROM subscription_payments WHERE payment_id = $1', [paymentId])
  return result.rows[0] || null
}

const upsertPaymentRow = async ({
  paymentId,
  email,
  deviceId,
  planId,
  amount,
  status,
  idempotenceKey,
  metadata,
  paidAt,
}) => {
  await pool.query(
    `INSERT INTO subscription_payments (
      payment_id, user_email, device_id, plan_id, amount, status, idempotence_key, metadata, paid_at
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
     ON CONFLICT (payment_id) DO UPDATE SET
       user_email = EXCLUDED.user_email,
       device_id = EXCLUDED.device_id,
       plan_id = EXCLUDED.plan_id,
       amount = EXCLUDED.amount,
       status = EXCLUDED.status,
       idempotence_key = COALESCE(EXCLUDED.idempotence_key, subscription_payments.idempotence_key),
       metadata = EXCLUDED.metadata,
       paid_at = COALESCE(EXCLUDED.paid_at, subscription_payments.paid_at),
       updated_at = CURRENT_TIMESTAMP`,
    [
      paymentId,
      email,
      deviceId,
      planId,
      amount,
      status,
      idempotenceKey || null,
      JSON.stringify(metadata || {}),
      paidAt || null,
    ]
  )
}

router.post('/trial-lock', async (req, res) => {
  try {
    const deviceId = String(req.body?.deviceId || '').trim()
    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId обязателен' })
    }

    const lock = await ensureDeviceTrialLock(deviceId)
    return res.json({
      trialStartedAt: toIso(lock.trial_started_at),
      trialEndsAt: toIso(lock.trial_ends_at),
    })
  } catch (error) {
    console.error('Error creating trial lock:', error)
    return res.status(500).json({ error: 'Ошибка при сохранении trial-статуса' })
  }
})

router.post('/sync-account', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email)
    const deviceId = String(req.body?.deviceId || '').trim()

    if (!isValidGmail(email)) {
      return res.status(400).json({ error: 'Разрешены только адреса @gmail.com' })
    }
    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId обязателен' })
    }

    const lock = await ensureDeviceTrialLock(deviceId)
    const subscription = await ensureUserSubscription(email, lock)
    return res.json({ subscription: getSubscriptionPayload(subscription) })
  } catch (error) {
    console.error('Error syncing account subscription:', error)
    return res.status(500).json({ error: 'Ошибка синхронизации подписки аккаунта' })
  }
})

router.post('/payments/create', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email)
    const planId = String(req.body?.planId || '').trim()
    const deviceId = String(req.body?.deviceId || '').trim()
    const returnUrl = String(req.body?.returnUrl || process.env.YOOKASSA_RETURN_URL || '').trim()
    const plan = PRO_PLANS[planId]

    if (!isValidGmail(email)) {
      return res.status(400).json({ error: 'Оплата доступна только для аккаунта с @gmail.com' })
    }
    if (!plan) {
      return res.status(400).json({ error: 'Некорректный тариф подписки' })
    }
    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId обязателен' })
    }
    if (!returnUrl) {
      return res.status(400).json({ error: 'Не задан URL возврата после оплаты' })
    }
    if (!isYooKassaConfigured()) {
      return res.status(503).json({ error: 'YooKassa не настроена: добавьте ключи в переменные окружения' })
    }

    const lock = await ensureDeviceTrialLock(deviceId)
    await ensureUserSubscription(email, lock)

    const idempotenceKey = randomUUID()
    const yooKassa = getYooKassaClient()
    const metadata = {
      planId,
      userEmail: email,
      deviceId,
      source: 'linguaquest',
    }

    const paymentResponse = await yooKassa.post(
      '/payments',
      {
        amount: {
          value: `${plan.price.toFixed(2)}`,
          currency: 'RUB',
        },
        capture: true,
        confirmation: {
          type: 'redirect',
          return_url: returnUrl,
        },
        description: `LinguaQuest Pro (${planId}) для ${email}`,
        metadata,
      },
      {
        headers: {
          'Idempotence-Key': idempotenceKey,
        },
      }
    )

    const payment = paymentResponse.data
    await upsertPaymentRow({
      paymentId: payment.id,
      email,
      deviceId,
      planId,
      amount: plan.price,
      status: payment.status || 'pending',
      idempotenceKey,
      metadata,
      paidAt: null,
    })

    return res.json({
      paymentId: payment.id,
      status: payment.status,
      confirmationUrl: payment.confirmation?.confirmation_url || null,
    })
  } catch (error) {
    console.error('Error creating payment:', error.response?.data || error)
    return res.status(500).json({ error: 'Ошибка создания платежа YooKassa' })
  }
})

router.get('/payments/status/:paymentId', async (req, res) => {
  try {
    const paymentId = String(req.params.paymentId || '').trim()
    const requestedEmail = normalizeEmail(req.query?.email)
    const requestedDeviceId = String(req.query?.deviceId || '').trim()

    if (!paymentId) {
      return res.status(400).json({ error: 'paymentId обязателен' })
    }

    await ensureTables()

    const localPayment = await getPaymentRow(paymentId)
    if (!localPayment) {
      return res.status(404).json({ error: 'Платёж не найден' })
    }

    let paymentStatus = localPayment.status
    let metadata = localPayment.metadata || {}
    let paidAt = localPayment.paid_at || null

    if (isYooKassaConfigured()) {
      const yooKassa = getYooKassaClient()
      const paymentResponse = await yooKassa.get(`/payments/${paymentId}`)
      const remotePayment = paymentResponse.data
      paymentStatus = remotePayment.status || paymentStatus
      metadata = remotePayment.metadata || metadata
      paidAt = paymentStatus === 'succeeded' ? (paidAt || new Date().toISOString()) : paidAt
    }

    const email = normalizeEmail(requestedEmail || metadata.userEmail || localPayment.user_email)
    const deviceId = String(requestedDeviceId || metadata.deviceId || localPayment.device_id || '').trim()
    const planId = String(metadata.planId || localPayment.plan_id || '').trim()

    let subscription = null

    if (email && deviceId) {
      const lock = await ensureDeviceTrialLock(deviceId)
      const userSubscription = await ensureUserSubscription(email, lock)
      subscription = getSubscriptionPayload(userSubscription)
    }

    if (paymentStatus === 'succeeded' && localPayment.status !== 'succeeded') {
      if (!email || !deviceId || !PRO_PLANS[planId]) {
        return res.status(400).json({ error: 'Недостаточно данных для активации Pro после оплаты' })
      }
      const updatedSubscription = await extendProSubscription(email, planId)
      subscription = getSubscriptionPayload(updatedSubscription)
    }

    await upsertPaymentRow({
      paymentId,
      email: email || localPayment.user_email,
      deviceId: deviceId || localPayment.device_id,
      planId: planId || localPayment.plan_id,
      amount: Number(localPayment.amount),
      status: paymentStatus,
      idempotenceKey: localPayment.idempotence_key,
      metadata,
      paidAt,
    })

    return res.json({ status: paymentStatus, subscription })
  } catch (error) {
    console.error('Error checking payment status:', error.response?.data || error)
    return res.status(500).json({ error: 'Ошибка проверки статуса платежа' })
  }
})

router.post('/payments/webhook', async (req, res) => {
  try {
    await ensureTables()

    const payment = req.body?.object
    if (!payment?.id) {
      return res.status(400).json({ error: 'Некорректный webhook payload' })
    }

    const metadata = payment.metadata || {}
    const status = payment.status || 'pending'
    const email = normalizeEmail(metadata.userEmail)
    const deviceId = String(metadata.deviceId || '').trim()
    const planId = String(metadata.planId || '').trim()
    const amount = Number(payment.amount?.value || 0)

    const existingPayment = await getPaymentRow(payment.id)
    if (status === 'succeeded' && existingPayment?.status !== 'succeeded') {
      if (email && deviceId && PRO_PLANS[planId]) {
        const lock = await ensureDeviceTrialLock(deviceId)
        await ensureUserSubscription(email, lock)
        await extendProSubscription(email, planId)
      } else {
        return res.status(400).json({ error: 'Недостаточно metadata для активации подписки' })
      }
    }

    await upsertPaymentRow({
      paymentId: payment.id,
      email: email || existingPayment?.user_email || '',
      deviceId: deviceId || existingPayment?.device_id || null,
      planId: planId || existingPayment?.plan_id || 'unknown',
      amount: amount || Number(existingPayment?.amount || 0),
      status,
      idempotenceKey: existingPayment?.idempotence_key || null,
      metadata,
      paidAt: status === 'succeeded' ? new Date().toISOString() : existingPayment?.paid_at || null,
    })

    return res.json({ ok: true })
  } catch (error) {
    console.error('YooKassa webhook error:', error)
    return res.status(500).json({ error: 'Ошибка обработки webhook YooKassa' })
  }
})

module.exports = router
