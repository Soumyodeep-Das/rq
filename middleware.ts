import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Check if the user is accessing a protected dashboard route
    if (request.nextUrl.pathname.startsWith('/dashboard')) {
        // Appwrite sets a cookie starting with "a_session_" (specifically, "a_session_lowercase-project-id")
        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID?.toLowerCase();
        
        let hasSession = false;
        if (projectId) {
            hasSession = request.cookies.has(`a_session_${projectId}`) || request.cookies.has(`a_session_${projectId}_legacy`);
        } else {
            // Fallback: check if any cookie starts with a_session_
            const allCookies = request.cookies.getAll();
            hasSession = allCookies.some(cookie => cookie.name.startsWith('a_session_'));
        }

        if (!hasSession) {
            const loginUrl = new URL('/login', request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    // Check if user is logged in and trying to access auth pages
    if (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/signup')) {
        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID?.toLowerCase();
        
        let hasSession = false;
        if (projectId) {
            hasSession = request.cookies.has(`a_session_${projectId}`) || request.cookies.has(`a_session_${projectId}_legacy`);
        } else {
            const allCookies = request.cookies.getAll();
            hasSession = allCookies.some(cookie => cookie.name.startsWith('a_session_'));
        }

        if (hasSession) {
            const dashboardUrl = new URL('/dashboard', request.url);
            return NextResponse.redirect(dashboardUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/login', '/signup'],
};
