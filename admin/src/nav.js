import { ActivityIcon, AdminsIcon, CollectionsIcon, CustomersIcon, DashboardIcon, EmailIcon, MediaIcon, MessagesIcon, OrdersIcon, ProductsIcon, ReviewsIcon, SizesIcon, SubscribersIcon } from './components/icons.jsx';

/**
 * The sidebar: groups of pages. `badge` names a count from /dashboard/counts
 * shown next to the item; `keywords` help the quick search (Ctrl+K) find it.
 */
export const NAV = [
  { group: 'Overview', items: [{ path: '/', label: 'Dashboard', icon: DashboardIcon, keywords: 'home sales revenue stats' }] },
  {
    group: 'Sales',
    items: [
      { path: '/orders', label: 'Orders', icon: OrdersIcon, badge: 'orders', keywords: 'order courier tracking shipping payment' },
      { path: '/customers', label: 'Customers', icon: CustomersIcon, keywords: 'buyers accounts people' },
    ],
  },
  {
    group: 'Catalogue',
    items: [
      { path: '/products', label: 'Products', icon: ProductsIcon, keywords: 'pieces frames art' },
      { path: '/collections', label: 'Collections', icon: CollectionsIcon, keywords: 'categories' },
      { path: '/pricing', label: 'Sizes & prices', icon: SizesIcon, keywords: 'price size delivery fee promotion discount' },
      { path: '/media-library', label: 'Media library', icon: MediaIcon, keywords: 'images photos uploads print files' },
    ],
  },
  {
    group: 'Engagement',
    items: [
      { path: '/reviews', label: 'Reviews', icon: ReviewsIcon, badge: 'reviews', keywords: 'ratings approve' },
      { path: '/messages', label: 'Messages', icon: MessagesIcon, badge: 'messages', keywords: 'inbox contact' },
      { path: '/subscribers', label: 'Subscribers', icon: SubscribersIcon, keywords: 'newsletter emails' },
    ],
  },
  {
    group: 'Team',
    items: [
      { path: '/admins', label: 'Admins', icon: AdminsIcon, keywords: 'team users access' },
      { path: '/activity', label: 'Activity log', icon: ActivityIcon, keywords: 'audit history log' },
    ],
  },
  {
    group: 'Settings',
    items: [{ path: '/email', label: 'Email', icon: EmailIcon, keywords: 'smtp mail order emails notifications test' }],
  },
];

export const NAV_ITEMS = NAV.flatMap((section) => section.items.map((item) => ({ ...item, group: section.group })));
