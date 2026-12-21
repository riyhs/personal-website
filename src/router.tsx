import { createRouter } from '@tanstack/react-router'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    // Smooth scrolling is for in-page anchors only; route changes and history restore snap
    // so the view-transition cross-fade isn't fighting a viewport scroll.
    scrollRestorationBehavior: 'instant',
    // Fetch a route's chunk and loader on hover/focus so the click renders immediately
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    // Every navigation runs inside document.startViewTransition: the page cross-fades and
    // elements sharing a view-transition-name (project thumbnails) morph between pages
    defaultViewTransition: true,
  })

  return router
}
