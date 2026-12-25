import { SvgIcon } from '@mui/material';

/** The admin's own line icons (sidebar and top bar): one weight, round ends. */
const line = (paths, name) => {
  function Icon(props) {
    return (
      <SvgIcon {...props} sx={{ fill: 'none', ...props.sx }} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {paths}
      </SvgIcon>
    );
  }
  Icon.displayName = name;
  return Icon;
};

export const DashboardIcon = line(
  <>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </>,
  'DashboardIcon',
);
export const OrdersIcon = line(<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" />, 'OrdersIcon');
export const CustomersIcon = line(
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c1.9.7 3.1 2.4 3.5 5.2" />
  </>,
  'CustomersIcon',
);
export const ProductsIcon = line(
  <>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
    <rect x="7.5" y="7.5" width="9" height="9" rx="1" />
  </>,
  'ProductsIcon',
);
export const CollectionsIcon = line(<path d="M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5" />, 'CollectionsIcon');
export const SizesIcon = line(<path d="M3.5 15.5 15.5 3.5l5 5-12 12zM8 11l2 2M11 8l2 2M14 5l2 2" />, 'SizesIcon');
export const MediaIcon = line(
  <>
    <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
  </>,
  'MediaIcon',
);
export const ReviewsIcon = line(<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.6l-5 2.6.9-5.6-4-3.9 5.6-.8z" />, 'ReviewsIcon');
export const MessagesIcon = line(
  <>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </>,
  'MessagesIcon',
);
export const SubscribersIcon = line(<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z" />, 'SubscribersIcon');
export const AdminsIcon = line(<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6zM9 12l2 2 4-4" />, 'AdminsIcon');
export const ActivityIcon = line(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
  'ActivityIcon',
);
export const EmailIcon = line(<path d="M21 11.5V8a2.5 2.5 0 0 0-2.5-2.5h-13A2.5 2.5 0 0 0 3 8v8a2.5 2.5 0 0 0 2.5 2.5H12M4 7l8 6 8-6M15.5 17.5H21M18.5 15l2.5 2.5-2.5 2.5" />, 'EmailIcon');
export const ShopIcon = line(<path d="M7 17 17 7M8 7h9v9" />, 'ShopIcon');
export const SearchIcon = line(
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </>,
  'SearchIcon',
);
export const BellIcon = line(<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />, 'BellIcon');
export const MenuIcon = line(<path d="M4 7h16M4 12h16M4 17h16" />, 'MenuIcon');
export const LockIcon = line(
  <>
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
    <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
  </>,
  'LockIcon',
);
export const SignOutIcon = line(<path d="M15 4.5h3.5A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5H15M10 16.5 14.5 12 10 7.5M14.5 12H4" />, 'SignOutIcon');
