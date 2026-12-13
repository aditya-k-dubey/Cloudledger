const PROVIDERS = ['AWS', 'Azure', 'GCP', 'Other'];
const CATEGORIES = ['compute', 'storage', 'network', 'database', 'other'];
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/; // 2026-12 ok, 2026-13 not

module.exports = { PROVIDERS, CATEGORIES, MONTH_REGEX };