import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Intentamos obtener la cookie del rol
  const rolUsuario = request.cookies.get('rolUsuario')?.value;
  const { pathname } = request.nextUrl;

  // 2. Si el usuario NO tiene cookie y NO está en login o registro, lo mandamos al login
  if (!rolUsuario && pathname !== '/login' && pathname !== '/registro') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. Si el usuario ya está logueado e intenta ir al login, lo mandamos a reportes
  if (rolUsuario && (pathname === '/login' || pathname === '/registro')) {
    return NextResponse.redirect(new URL('/reportes', request.url));
  }

  return NextResponse.next();
}

// Configuramos qué rutas debe proteger el middleware
export const config = {
  matcher: [
    /*
     * Protege todas las rutas excepto:
     * - api (rutas de servidor)
     * - _next/static (archivos estáticos)
     * - _next/image (optimización de imágenes)
     * - favicon.ico (icono de la pestaña)
     * - public (carpeta de assets)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|uploads).*)',
  ],
};