export async function useFetch(
  url: string,
  method: string = 'get',
  body?: any,
  header?: any
): Promise<{ ok: true; data?: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/${url}`, {
      credentials: 'include',
      method: method,

      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
      headers: header ? header : {}
    })

    if (!response.ok) throw new Error('Not OK!')
    if (response.statusText !== 'No Content')
      try {
        const data = await response.json()
        return { ok: true, data }
      } catch (jsonError) {
        return { ok: false, error: 'InvalidJson' }
      }
    else return { ok: true }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
