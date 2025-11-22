export async function getPermissionData(
  name: string
): Promise<{ ok: true; data: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/page-permission/${name}`, {
      credentials: 'include'
    })
    if (!response.ok) throw new Error('Not OK!')
    try {
      const data = await response.json()
      return { ok: true, data }
    } catch (jsonError) {
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
