const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const requestJson = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data?.error || 'Ошибка запроса к серверу')
    error.status = response.status
    error.payload = data
    throw error
  }

  return data
}

export const lockDeviceTrial = async (deviceId) => requestJson('/subscriptions/trial-lock', {
  method: 'POST',
  body: JSON.stringify({ deviceId }),
})

export const syncAccountSubscription = async ({ email, deviceId, subscription }) => requestJson('/subscriptions/sync-account', {
  method: 'POST',
  body: JSON.stringify({ email, deviceId, subscription }),
})

export const createSubscriptionPayment = async ({ email, planId, deviceId, returnUrl }) => requestJson('/subscriptions/payments/create', {
  method: 'POST',
  body: JSON.stringify({ email, planId, deviceId, returnUrl }),
})

export const getSubscriptionPaymentStatus = async ({ paymentId, email, deviceId }) => requestJson(
  `/subscriptions/payments/status/${encodeURIComponent(paymentId)}?email=${encodeURIComponent(email)}&deviceId=${encodeURIComponent(deviceId)}`
)
