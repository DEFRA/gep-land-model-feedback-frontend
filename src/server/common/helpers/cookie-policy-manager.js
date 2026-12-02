import { config } from '#/config/config.js'

const cookieNamePolicy = config.get('cookieConsent.name')
const legacyCookieName = 'gep-land-model-feedback-frontend_policy'
const cookiePolicy = config.get('cookieConsent.policy')
const cookieConfig = config.get('cookieConsent.config')

function isValidPolicy (policy) {
  return policy?.essential === true &&
    typeof policy.confirmed === 'boolean' &&
    typeof policy.analytics === 'boolean'
}

function migratePolicy (request, h) {
  const legacyPolicy = request.state[legacyCookieName]

  if (isValidPolicy(legacyPolicy)) {
    if (!isValidPolicy(request.state[cookieNamePolicy])) {
      request.state[cookieNamePolicy] = legacyPolicy
      h.state(cookieNamePolicy, legacyPolicy, { ...cookiePolicy, ...cookieConfig })
    }
    h.unstate(legacyCookieName)
  }
}

function getCurrentPolicy (request, h) {
  let cookiesPolicy = request.state[cookieNamePolicy]

  if (!isValidPolicy(cookiesPolicy)) {
    cookiesPolicy = createDefaultPolicy(h)
  }

  return cookiesPolicy
}

function createDefaultPolicy (h) {
  const cookiesPolicy = { confirmed: false, essential: true, analytics: false }

  h.state(cookieNamePolicy, cookiesPolicy, { ...cookiePolicy, ...cookieConfig })

  return cookiesPolicy
}

function updatePolicy (request, h, analytics) {
  const cookiesPolicy = getCurrentPolicy(request, h)

  cookiesPolicy.analytics = analytics
  cookiesPolicy.confirmed = true

  h.state(cookieNamePolicy, cookiesPolicy, { ...cookiePolicy, ...cookieConfig })

  if (!analytics) {
    removeAnalytics(request, h)
  }
}

function removeAnalytics (request, h) {
  const googleCookiesRegex = /^_ga$|^_ga_.*$|^_gid$|^_gat(?:_.*)?$|^_dc_gtm_.*$/

  for (const cookieName of Object.keys(request.state)) {
    if (googleCookiesRegex.test(cookieName)) {
      h.unstate(cookieName)
    }
  }
}

export { getCurrentPolicy, legacyCookieName, migratePolicy, updatePolicy, removeAnalytics }
