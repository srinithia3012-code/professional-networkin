import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// 1. Define which routes are protected
const isProtectedRoute = createRouteMatcher([
  '/network(.*)', 
  '/api(.*)'
]);

export default clerkMiddleware((auth, req) => {
  // 2. If the route matches our list, enforce authentication
  if (isProtectedRoute(req)) {
    auth().protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|musk)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
