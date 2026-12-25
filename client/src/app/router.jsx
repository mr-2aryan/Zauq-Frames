import { createBrowserRouter } from 'react-router';
import { ROUTES, UPCOMING_PAGES } from '@/config/routes';
import { CheckoutLayout } from '@/layouts/CheckoutLayout/CheckoutLayout';
import { MainLayout } from '@/layouts/MainLayout/MainLayout';
import RouteErrorPage from '@/pages/RouteErrorPage';

const RELOADED_KEY = 'zauq:reloaded';

/** The site was updated since this tab was opened, so the old page files are gone: open the page afresh. */
function openAfresh() {
  sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
  const { pathname, search, hash } = router.state.navigation.location ?? window.location;
  // Going to the address already open would only move to its #hash.
  if (pathname + search === window.location.pathname + window.location.search) window.location.reload();
  else window.location.assign(pathname + search + hash);
  // The browser is leaving: nothing more to show here.
  return new Promise(() => {});
}

/** A page whose own code loads when it is opened. `prefetch` only downloads it. */
const page = (load) =>
  Object.assign(
    async () => {
      try {
        return { Component: (await load()).default };
      } catch (error) {
        const justReloaded = Date.now() - Number(sessionStorage.getItem(RELOADED_KEY) ?? 0) < 15_000;
        if (justReloaded || !navigator.onLine) throw error;
        return openAfresh();
      }
    },
    { prefetch: load },
  );

const PAGES = {
  About: page(() => import('@/pages/AboutPage')),
  Account: page(() => import('@/pages/AccountPage')),
  Blog: page(() => import('@/pages/BlogPage')),
  BlogPost: page(() => import('@/pages/BlogPostPage')),
  Care: page(() => import('@/pages/CarePage')),
  Cart: page(() => import('@/pages/CartPage')),
  Checkout: page(() => import('@/pages/CheckoutPage')),
  Craftsmanship: page(() => import('@/pages/CraftsmanshipPage')),
  Contact: page(() => import('@/pages/ContactPage')),
  ComingSoon: page(() => import('@/pages/ComingSoonPage')),
  CustomFrames: page(() => import('@/pages/CustomFramesPage')),
  Faq: page(() => import('@/pages/FaqPage')),
  Home: page(() => import('@/pages/HomePage')),
  NotFound: page(() => import('@/pages/NotFoundPage')),
  OrderConfirmation: page(() => import('@/pages/OrderConfirmationPage')),
  Privacy: page(() => import('@/pages/PrivacyPage')),
  Product: page(() => import('@/pages/ProductPage')),
  Refunds: page(() => import('@/pages/RefundsPage')),
  Returns: page(() => import('@/pages/ReturnsPage')),
  Shipping: page(() => import('@/pages/ShippingPage')),
  Shop: page(() => import('@/pages/ShopPage')),
  Sizes: page(() => import('@/pages/SizesPage')),
  Terms: page(() => import('@/pages/TermsPage')),
  TrackOrder: page(() => import('@/pages/TrackOrderPage')),
};

/** Downloads the pages people go to next, one after another. */
export async function prefetchPages() {
  try {
    for (const { prefetch } of [PAGES.Shop, PAGES.Product, PAGES.CustomFrames, PAGES.Cart, PAGES.Checkout]) await prefetch();
  } catch {
    // Only a head start: the page is loaded when it is opened.
  }
}

/** Route `handle.title` is used by placeholder pages for their heading. */
export const router = createBrowserRouter([
  {
    // Checkout has its own minimal frame (no site header or footer).
    element: <CheckoutLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: ROUTES.checkout, lazy: PAGES.Checkout },
      { path: ROUTES.orderConfirmation, lazy: PAGES.OrderConfirmation },
    ],
  },
  {
    element: <MainLayout />,
    // Fallback if the layout itself fails.
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Page-level errors render inside the layout so header/footer stay visible.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, lazy: PAGES.Home },
          { path: ROUTES.shop, lazy: PAGES.Shop },
          { path: '/collections/:collection', lazy: PAGES.Shop },
          { path: '/products/:slug', lazy: PAGES.Product },
          { path: ROUTES.customFrames, lazy: PAGES.CustomFrames },
          { path: ROUTES.cart, lazy: PAGES.Cart },
          { path: ROUTES.account, lazy: PAGES.Account },
          { path: ROUTES.contact, lazy: PAGES.Contact },
          { path: ROUTES.faqs, lazy: PAGES.Faq },
          { path: ROUTES.trackOrder, lazy: PAGES.TrackOrder },
          { path: ROUTES.about, lazy: PAGES.About },
          { path: ROUTES.craftsmanship, lazy: PAGES.Craftsmanship },
          { path: ROUTES.shipping, lazy: PAGES.Shipping },
          { path: ROUTES.returns, lazy: PAGES.Returns },
          { path: ROUTES.care, lazy: PAGES.Care },
          { path: ROUTES.terms, lazy: PAGES.Terms },
          { path: ROUTES.privacy, lazy: PAGES.Privacy },
          { path: ROUTES.refunds, lazy: PAGES.Refunds },
          { path: ROUTES.sizes, lazy: PAGES.Sizes },
          { path: ROUTES.blog, lazy: PAGES.Blog },
          { path: `${ROUTES.blog}/:slug`, lazy: PAGES.BlogPost },
          ...UPCOMING_PAGES.map(({ path, title }) => ({ path, lazy: PAGES.ComingSoon, handle: { title } })),
          { path: '*', lazy: PAGES.NotFound },
        ],
      },
    ],
  },
]);
