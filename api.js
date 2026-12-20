export async function request(path, token, body, method = body ? 'POST' : 'GET') {
  const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '')
  if (!base || (!__DEV__ && !base.startsWith('https://')))
    throw new Error('Configure EXPO_PUBLIC_API_URL com o endereço HTTPS da API.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25000)
  try {
    const response = await fetch(base + path, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const result = await response.json()
    if (!response.ok) {
      const error = new Error(result.error?.message || 'Falha no servidor.')
      error.status = response.status
      throw error
    }
    return result
  } catch (error) {
    if (error.status) throw error
    throw new Error('Sem resposta do servidor. Confira sua conexão e tente novamente.')
  } finally {
    clearTimeout(timer)
  }
}
