import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token');
  const isLoginPage = request.nextUrl.pathname === '/login';

  // Redirect to login if accessing dashboard without token
  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect to dashboard if logged in and trying to access login page
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Role-Based Access Control
  const role = request.cookies.get('user_role')?.value;
  const path = request.nextUrl.pathname;

  if (token && !isLoginPage) {
    if (role === 'sdm' && path.startsWith('/penggajian')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    if (role === 'keuangan' && (path.startsWith('/karyawan') || path.startsWith('/presensi') || path.startsWith('/cuti'))) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - static extensions like .png, .jpg, .svg
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|svg|gif|webp)$).*)',
  ],
};
