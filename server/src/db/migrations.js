/**
 * The database schema, as numbered steps. Each runs once, in order, in its own
 * transaction, and is recorded in `schema_migrations`. Never edit a step that
 * has run — add a new one.
 *
 * Each collection is a table of records: an `id`, the record itself as JSONB
 * (`data`) and its timestamps, with indexes on the fields it is looked up by.
 */
const collection = (table) => `
  create table ${table} (
    id text primary key,
    data jsonb not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );`;

export const MIGRATIONS = [
  {
    id: '001_initial',
    sql: `
      ${collection('users')}
      create unique index users_email on users ((data->>'email'));

      ${collection('orders')}
      create index orders_customer on orders ((data->>'customerId'));

      ${collection('reviews')}
      create index reviews_product on reviews ((data->>'productId'));

      ${collection('messages')}

      ${collection('subscribers')}
      create unique index subscribers_email on subscribers ((data->>'email'));

      -- Sign-in sessions: only a hash of each token is kept.
      create table sessions (
        token_hash text primary key,
        user_id text not null references users (id) on delete cascade,
        expires_at timestamptz not null,
        created_at timestamptz not null default now()
      );
      create index sessions_user on sessions (user_id);
    `,
  },
  {
    // The shop's catalogue and settings move into the database so the admin can edit them;
    // uploaded images are files on disk, recorded in `media` (never stored in the database).
    id: '002_catalogue_and_admin',
    sql: `
      ${collection('collections')}
      create unique index collections_slug on collections ((data->>'slug'));

      ${collection('products')}
      create unique index products_slug on products ((data->>'slug'));
      create index products_collection on products ((data->>'collection'));

      -- Shop settings, one record per key (e.g. 'frames': sizes, prices, delivery, promotion).
      ${collection('settings')}
      create unique index settings_key on settings ((data->>'key'));

      -- Uploaded images: where each file and its resized copies are stored on disk.
      ${collection('media')}

      -- Who did what in the admin, and when.
      ${collection('admin_activity')}
      create index admin_activity_created on admin_activity (created_at desc);

      -- A session is either a shop sign-in or an admin sign-in; one can't stand in for the other.
      alter table sessions add column scope text not null default 'shop';
    `,
  },
  {
    // When each sign-in was last used: admin sessions end after an hour of no activity.
    id: '003_session_activity',
    sql: `alter table sessions add column last_seen_at timestamptz not null default now();`,
  },
  {
    // Blog posts, edited in the admin (they used to live in the shop's code).
    id: '004_blog',
    sql: `
      ${collection('blog_posts')}
      create unique index blog_posts_slug on blog_posts ((data->>'slug'));
    `,
  },
  {
    // A seventh size, 6 × 8 in: added to the price list (unless it is there already) and to
    // the blog posts that count or list the sizes.
    id: '005_size_6x8',
    sql: `
      update settings
      set data = jsonb_set(data, '{value,sizes}', '[{"id": "6x8", "width": 6, "height": 8, "salePrice": 1250, "description": "Our smallest: desks, shelves and gifts."}]'::jsonb || (data->'value'->'sizes')),
          updated_at = now()
      where data->>'key' = 'frames'
        and not (data->'value'->'sizes') @> '[{"id": "6x8"}]'::jsonb;

      update blog_posts
      set data = replace(replace(replace(replace(data::text, 'six sizes', 'seven sizes'), 'Six sizes', 'Seven sizes'),
                         '[["8 × 10 in", "20 × 25 cm"', '[["6 × 8 in", "15 × 20 cm", "Our smallest: desks, shelves and gifts"], ["8 × 10 in", "20 × 25 cm"'),
                         '[["8 × 10 in", "1200 × 1500 or more"', '[["6 × 8 in", "900 × 1200 or more"], ["8 × 10 in", "1200 × 1500 or more"')::jsonb,
          updated_at = now()
      where data::text ~ '[Ss]ix sizes';
    `,
  },
  {
    // 6 × 8 in starts at Rs 1,200, not 1,250 (a price already changed in the admin stays).
    id: '006_size_6x8_price',
    sql: `
      update settings
      set data = jsonb_set(data, '{value,sizes}', (
            select jsonb_agg(case when size @> '{"id": "6x8", "salePrice": 1250}'::jsonb then jsonb_set(size, '{salePrice}', '1200') else size end order by place)
            from jsonb_array_elements(data->'value'->'sizes') with ordinality as list(size, place))),
          updated_at = now()
      where data->>'key' = 'frames'
        and (data->'value'->'sizes') @> '[{"id": "6x8", "salePrice": 1250}]'::jsonb;
    `,
  },
  {
    // The 6 × 8 in the size guide's advice too, not only in its table.
    id: '007_size_6x8_advice',
    sql: `
      update blog_posts
      set data = replace(replace(data::text, 'Shelves and desks: 8 × 10, propped', 'Shelves and desks: 6 × 8 or 8 × 10, propped'),
                         'Above a bedside table, an 8 × 10 or 12 × 16 is plenty.', 'Above a bedside table, an 8 × 10 or 12 × 16 is plenty; on a desk or shelf, a 6 × 8.')::jsonb,
          updated_at = now()
      where data::text like '%Shelves and desks: 8 × 10, propped%';
    `,
  },
];
