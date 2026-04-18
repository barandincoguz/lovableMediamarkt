import geoip, { Lookup } from 'geoip-lite'

export default defineEventHandler(async (event) => {
  const query = getQuery(event) as any

  try {
    if (!query || !query.clientIP) {
      throw createError({
        statusMessage: "Error!!"
      })
    }
    const geoData = geoip.lookup(query?.clientIP)
    return geoData
  } catch (error) {
    throw createError({
      statusMessage: "Error!!"
    })
  }
})
