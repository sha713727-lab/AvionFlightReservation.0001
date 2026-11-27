import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

const API = process.env.API_INTERNAL_URL

/** Bust the public content cache after an authenticated admin write. */
export async function POST(request: Request) {
  if (!API) return NextResponse.json({ title: 'Misconfigured' }, { status: 500 })
  const cookie = request.headers.get('cookie') ?? ''
  if (!cookie.includes('avio_admin=')) return NextResponse.json({ title: 'Unauthorized' }, { status: 401 })

  const me = await fetch(`${API.replace(/\/$/, '')}/api/v1/admin/auth/me`, {
    headers: { Accept: 'application/json', cookie },
    cache: 'no-store',
    signal: AbortSignal.timeout(5_000),
  }).catch(() => null)
  if (!me?.ok) return NextResponse.json({ title: 'Unauthorized' }, { status: 401 })

  revalidateTag('content', { expire: 0 })
  revalidatePath('/', 'layout')
  return NextResponse.json({ revalidated: true })
}
