import { NextRequest, NextResponse } from 'next/server'

const BACKEND_BASE = process.env.BACKEND_URL || 'http://127.0.0.1:8000'

async function proxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const joined = path.map(encodeURIComponent).join('/')
  const search = request.nextUrl.search || ''
  const targetUrl = `${BACKEND_BASE}/api/${joined}/${search}`

  const headers = new Headers()
  const auth = request.headers.get('authorization')
  if (auth) headers.set('authorization', auth)
  const ct = request.headers.get('content-type')
  if (ct) headers.set('content-type', ct)

  const method = request.method
  const body = method === 'GET' || method === 'HEAD' ? undefined : await request.text()

  const upstream = await fetch(targetUrl, {
    method,
    headers,
    body,
    redirect: 'manual',
  })

  const respHeaders = new Headers()
  const upCt = upstream.headers.get('content-type')
  if (upCt) respHeaders.set('content-type', upCt)

  const respText = await upstream.text()
  return new NextResponse(respText, {
    status: upstream.status,
    headers: respHeaders,
  })
}

export const GET = proxy
export const POST = proxy
export const PATCH = proxy
export const PUT = proxy
export const DELETE = proxy
