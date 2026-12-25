import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Box, Button, ButtonBase, Stack, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth.jsx';
import { CustomersIcon, OrdersIcon, ProductsIcon } from '../components/icons.jsx';
import { EmptyState, Framed, IconTile, Loader, PageHeader, Person, Section, Segmented, Stat, StatusChip } from '../components/ui.jsx';
import { color, motion } from '../design/tokens.js';
import { ago, money } from '../lib/format.js';
import { useData } from '../lib/hooks.jsx';

const RANGES = [
  ['today', 'Today'],
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['90d', '90 days'],
  ['all', 'All time'],
];

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

/** A line in a list that opens something: lights up on hover, sinks a little when pressed. */
const rowLink = {
  width: 'calc(100% + 24px)',
  mx: -1.5,
  px: 1.5,
  py: 1.25,
  gap: 1.75,
  justifyContent: 'flex-start',
  textAlign: 'left',
  fontFamily: 'inherit',
  borderRadius: '14px',
  transition: `background-color ${motion.base} ${motion.ease}, transform .5s ${motion.spring}`,
  '&:hover': { bgcolor: color.hover },
  '&:active': { transform: 'scale(.99)' },
  '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
};

/** One line of the to-do list: a count, what it means, and a link to deal with it. */
function ToDo({ label, count, to, tone }) {
  return (
    <ButtonBase component={Link} to={to} sx={{ ...rowLink, '&:hover .todo-arrow': { opacity: 0.9, transform: 'translateX(3px)' } }}>
      <IconTile tone={count ? tone : 'gray'} size={40} sx={{ fontWeight: 600, fontSize: 17, px: 0.5 }}>
        {count}
      </IconTile>
      <Typography sx={{ flex: 1, fontWeight: 600, fontSize: 14.5, color: count ? 'text.primary' : 'text.secondary' }}>{label}</Typography>
      <ChevronRightIcon className="todo-arrow" sx={{ fontSize: 20, color: 'text.secondary', opacity: 0.5, transition: `transform .5s ${motion.spring}, opacity ${motion.base}` }} />
    </ButtonBase>
  );
}

/** Revenue per day as bars; hover a bar for the day's figures. */
function Chart({ series }) {
  const max = Math.max(1, ...series.map((p) => p.revenue));
  const labelEvery = Math.ceil(series.length / 8);
  const gap = series.length > 60 ? '2px' : series.length > 20 ? '5px' : '8px';
  const corner = series.length > 60 ? 3 : 8;
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative', flex: 1, minHeight: 220, mt: 3.5 }}>
        {[1, 0.5, 0].map((f) => (
          <Box key={f} sx={{ position: 'absolute', left: 0, right: 0, bottom: `${f * 100}%`, borderTop: `1px ${f ? 'dashed' : 'solid'} var(--gridline)` }}>
            {f > 0 && (
              <Typography className="tabular" variant="caption" sx={{ position: 'absolute', left: 0, top: -18, color: color.inkFaint, fontSize: 11 }}>
                {money(Math.round(max * f))}
              </Typography>
            )}
          </Box>
        ))}
        <Stack direction="row" sx={{ position: 'absolute', inset: 0, alignItems: 'flex-end', gap }}>
          {series.map((p, i) => (
            <Tooltip key={p.day} enterDelay={0} title={`${p.day}: ${p.orders} order${p.orders === 1 ? '' : 's'} · ${money(p.revenue)}`}>
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: `${corner}px ${corner}px 3px 3px`,
                  background: p.revenue ? 'var(--bars)' : 'var(--bar-empty)',
                  boxShadow: p.revenue ? 'inset 0 1px 0 rgba(255,255,255,.3)' : 'none',
                  transformOrigin: 'bottom',
                  animation: `zq-grow .9s ${motion.spring} backwards`,
                  transition: `height .7s ${motion.spring}, filter ${motion.base}`,
                  '&:hover': { filter: 'brightness(1.15) saturate(1.1)' },
                }}
                style={{ height: `${p.revenue ? Math.max(3, (p.revenue / max) * 100) : 2}%`, animationDelay: `${Math.min(i * 0.025, 0.8)}s` }}
              />
            </Tooltip>
          ))}
        </Stack>
      </Box>
      <Stack direction="row" sx={{ mt: 1.25, gap }}>
        {series.map((p, i) => (
          <Typography key={p.day} className="tabular" variant="caption" sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 11, color: color.inkFaint }}>
            {i % labelEvery === 0 ? new Date(`${p.day}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}

export default function DashboardPage() {
  const { admin } = useAuth();
  const [range, setRange] = useState('30d');
  const query = useData(`/dashboard?range=${range}`);
  const first = admin?.name?.split(' ')[0] ?? '';
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={`${greeting()}${first ? `, ${first}` : ''}`}
        subtitle="Here’s how the shop is doing, and what needs you today."
        actions={
          <Segmented label="Period" value={range} onChange={setRange} options={RANGES} />
        }
      />
      <Loader query={query}>
        {(d) => (
          <Stack spacing={2}>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(5, minmax(0, 1fr))' } }}>
              <Stat label="Revenue" value={money(d.totals.revenue)} hint="Excluding cancelled orders" icon={PaymentsOutlinedIcon} />
              <Stat label="Orders" value={d.totals.orders} hint={d.totals.cancelled ? `${d.totals.cancelled} cancelled` : 'None cancelled'} icon={OrdersIcon} tone="terra" />
              <Stat label="Average order" value={money(d.totals.averageOrder)} icon={ShoppingBagOutlinedIcon} tone="brass" />
              <Stat label="Frames sold" value={d.totals.pieces} icon={ProductsIcon} tone="blue" />
              <Stat label="New accounts" value={d.totals.newCustomers} hint={`${d.audience.subscribers} newsletter subscribers`} icon={CustomersIcon} tone="green" />
            </Box>

            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.8fr) minmax(0, 1fr)' }, alignItems: 'stretch' }}>
              <Section title="Revenue by day" contentSx={{ height: '100%', display: 'flex', flexDirection: 'column' }} subtitle={`${money(d.totals.revenue)} from ${d.totals.orders} order${d.totals.orders === 1 ? '' : 's'}`}>
                {d.series.some((p) => p.orders) ? <Chart series={d.series} /> : <EmptyState icon={PaymentsOutlinedIcon} title="No sales in this period" text="Orders will show here day by day as they come in." />}
              </Section>
              <Section title="To do" subtitle="Click one to deal with it">
                <Stack>
                  <ToDo label="New orders to confirm" count={d.toDo.pending} to="/orders?status=pending" tone="orange" />
                  <ToDo label="Confirmed, to start" count={d.toDo.confirmed} to="/orders?status=confirmed" tone="blue" />
                  <ToDo label="Printing & framing" count={d.toDo.inProduction} to="/orders?status=in_production" tone="purple" />
                  <ToDo label="Shipped, on the way" count={d.toDo.shipped} to="/orders?status=shipped" tone="indigo" />
                  <ToDo label="Delivered, not marked paid" count={d.toDo.unpaidDelivered} to="/orders?status=delivered&payment=unpaid" tone="red" />
                  <ToDo label="New messages" count={d.toDo.newMessages} to="/messages" tone="olive" />
                  <ToDo label="Reviews to approve" count={d.toDo.pendingReviews} to="/reviews" tone="brass" />
                </Stack>
              </Section>
            </Box>

            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(0, 1.3fr)' }, alignItems: 'stretch' }}>
              <Section
                title="Best sellers"
                action={
                  <Button component={Link} to="/products" size="small">
                    All products
                  </Button>
                }
              >
                {d.topProducts.length === 0 ? (
                  <EmptyState title="Nothing sold yet" text="Your best-selling pieces in this period will be listed here." />
                ) : (
                  <Stack>
                    {d.topProducts.map((p, i) => (
                      <Stack key={p.key} direction="row" spacing={1.75} sx={{ alignItems: 'center', py: 1 }}>
                        <Typography className="tabular" sx={{ width: 16, fontWeight: 600, color: color.inkFaint, fontSize: 13 }}>
                          {i + 1}
                        </Typography>
                        <Framed src={p.image} size={34} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 600, fontSize: 14.5 }} noWrap>
                            {p.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {p.quantity} sold
                          </Typography>
                        </Box>
                        <Typography className="tabular" sx={{ fontWeight: 600 }}>
                          {money(p.revenue)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Section>
              <Section
                title="Recent orders"
                action={
                  <Button component={Link} to="/orders" size="small" endIcon={<ArrowForwardIcon />}>
                    All orders
                  </Button>
                }
              >
                {d.recentOrders.length === 0 ? (
                  <EmptyState icon={OrdersIcon} title="No orders yet" text="New orders appear here the moment they’re placed." />
                ) : (
                  <Stack>
                    {d.recentOrders.map((o) => (
                      <ButtonBase
                        key={o.id}
                        component={Link}
                        to={`/orders/${o.id}`}
                        sx={rowLink}
                      >
                        <Person name={o.name} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 600, fontSize: 14.5 }} noWrap>
                            {o.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {o.id} · {o.city} · {ago(o.createdAt)}
                          </Typography>
                        </Box>
                        <StatusChip status={o.status} />
                        <Typography className="tabular" sx={{ fontWeight: 600, minWidth: 84, textAlign: 'right' }}>
                          {money(o.total)}
                        </Typography>
                      </ButtonBase>
                    ))}
                  </Stack>
                )}
              </Section>
            </Box>
          </Stack>
        )}
      </Loader>
    </>
  );
}
