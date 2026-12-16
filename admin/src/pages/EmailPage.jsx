import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import WifiTetheringOutlinedIcon from '@mui/icons-material/WifiTetheringOutlined';
import { Alert, Box, Button, Chip, Collapse, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { Loader, PageHeader, Section } from '../components/ui.jsx';
import { color, font, radius } from '../design/tokens.js';
import { api, ApiError } from '../lib/api.js';
import { ORDER_STATUS } from '../lib/format.js';
import { useData, useUi } from '../lib/hooks.jsx';

/** The lines to add to server/.env, shown as an example (a Gmail account with an App Password). */
const ENV_EXAMPLE = `SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=zauqframes.store@gmail.com
SMTP_PASS=your-16-letter-app-password
MAIL_FROM=Zauq Frames <zauqframes.store@gmail.com>
MAIL_REPLY_TO=zauqframes.store@gmail.com
PUBLIC_URL=https://zauqframes.com`;

function Code({ children }) {
  return (
    <Box
      component="pre"
      sx={{
        m: 0,
        p: 1.5,
        borderRadius: `${radius.sm}px`,
        bgcolor: 'rgba(31,38,16,.06)',
        border: `1px solid ${color.line}`,
        fontFamily: font.mono,
        fontSize: 13,
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-all',
      }}
    >
      {children}
    </Box>
  );
}

/** One row of the settings list: a label and its value. */
function Row({ label, children, warn }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '170px minmax(0, 1fr)' }, gap: { xs: 0.25, sm: 2 }, py: 1.1, borderTop: `1px solid ${color.line}` }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word', color: warn ? 'warning.dark' : 'text.primary' }}>
        {children}
      </Typography>
    </Box>
  );
}

/** Splits what was typed (commas, spaces or new lines) into email addresses. */
const toList = (text) => text.split(/[\s,;]+/).filter(Boolean);

/** Who in the studio is emailed the moment an order comes in. */
function OrderAlerts({ alerts, configured }) {
  const { admin } = useAuth();
  const { notify } = useUi();
  const [saved, setSaved] = useState(alerts);
  const [enabled, setEnabled] = useState(alerts.enabled);
  const [to, setTo] = useState(alerts.recipients.join(', '));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const changed = enabled !== saved.enabled || toList(to).join() !== saved.recipients.join();

  const save = async (event) => {
    event.preventDefault();
    setBusy('save');
    setError('');
    try {
      const next = await api('/email/alerts', { method: 'PUT', body: { enabled, recipients: toList(to) } });
      setSaved(next);
      setTo(next.recipients.join(', '));
      notify(next.enabled ? `New orders will be emailed to ${next.recipients.join(', ')}.` : 'New-order emails are off.');
    } catch (problem) {
      setError((problem instanceof ApiError && Object.values(problem.fields)[0]) || problem.message);
    } finally {
      setBusy('');
    }
  };

  const sendSample = async () => {
    setBusy('sample');
    try {
      const recipient = saved.recipients[0] ?? admin?.email;
      await api('/email/test', { method: 'POST', body: { to: recipient, status: 'new_order_alert' } });
      notify(`Sample sent to ${recipient}. It can take a minute to arrive.`);
    } catch (problem) {
      notify(problem.message, 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <Section
      sx={{ mb: 3 }}
      title="New order alerts"
      subtitle="An email to you the moment someone orders: what to make, where it goes, and buttons to open the order, WhatsApp or call."
      action={
        <FormControlLabel
          sx={{ mr: 0, ml: 0.5, flex: 'none' }}
          control={<Switch checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />}
          label={<Typography component="span" variant="body2" sx={{ fontWeight: 700 }}>{enabled ? 'On' : 'Off'}</Typography>}
        />
      }
    >
      <Box component="form" onSubmit={save} noValidate>
        <Collapse in={enabled}>
          <TextField
            label="Send alerts to"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setError('');
            }}
            error={Boolean(error)}
            helperText={error || 'For more than one person, separate the addresses with a comma (up to 5).'}
            fullWidth
            sx={{ mt: 0.75, mb: 2 }}
            slotProps={{ htmlInput: { inputMode: 'email', autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false } }}
          />
        </Collapse>
        {!enabled && error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
          <Button type="submit" variant="contained" disabled={!changed || Boolean(busy)}>
            {busy === 'save' ? 'Saving…' : 'Save'}
          </Button>
          <Button variant="outlined" startIcon={<NotificationsActiveOutlinedIcon />} onClick={sendSample} disabled={!configured || changed || !saved.enabled || Boolean(busy)}>
            {busy === 'sample' ? 'Sending…' : 'Send me a sample'}
          </Button>
          {!configured && (
            <Typography variant="body2" color="text.secondary">
              Alerts start once the mail server below is set up.
            </Typography>
          )}
        </Stack>
      </Box>
    </Section>
  );
}

function EmailSettings({ settings }) {
  const { admin } = useAuth();
  const [check, setCheck] = useState(null);
  const [checking, setChecking] = useState(false);
  const [test, setTest] = useState({ to: admin?.email ?? '', status: 'pending' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState({});

  const { configured } = settings;
  const publicUrlOk = settings.publicUrl.startsWith('https://') && !settings.publicUrl.includes('localhost');
  const state = !configured
    ? { label: 'Not set up', color: 'warning' }
    : check?.ok === false
      ? { label: 'Problem', color: 'error' }
      : check?.ok
        ? { label: 'Connected', color: 'success' }
        : { label: 'Set up, not checked yet', color: 'info' };

  const runCheck = async () => {
    setChecking(true);
    setCheck(null);
    try {
      setCheck(await api('/email/check', { method: 'POST' }));
    } catch (problem) {
      setCheck({ ok: false, message: problem.message });
    } finally {
      setChecking(false);
    }
  };

  const sendTest = async (event) => {
    event.preventDefault();
    setSending(true);
    setSent(null);
    setError({});
    try {
      const result = await api('/email/test', { method: 'POST', body: test });
      setSent({ ok: true, message: `Sent to ${result.to}. It can take a minute to arrive, so check the spam folder too.` });
    } catch (problem) {
      if (problem instanceof ApiError && problem.fields?.to) setError({ to: problem.fields.to });
      else setSent({ ok: false, message: problem.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <OrderAlerts alerts={settings.alerts} configured={configured} />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.15fr) minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
        <Section
          title="Mail server"
          subtitle="Read from the server’s settings file. The password is never shown here."
          action={<Chip size="small" color={state.color} variant={state.color === 'success' ? 'filled' : 'outlined'} label={state.label} />}
        >
          <Box>
            <Row label="SMTP server">{settings.host ? `${settings.host} : ${settings.port} (${settings.secure ? 'SSL/TLS' : 'STARTTLS'})` : '—'}</Row>
            <Row label="Username">{settings.user ?? '—'}</Row>
            <Row label="Password" warn={configured && !settings.passwordSet}>
              {settings.passwordSet ? 'Saved on the server (hidden)' : 'Not set'}
            </Row>
            <Row label="Sent from">{settings.from}</Row>
            <Row label="Replies go to">{settings.replyTo}</Row>
            <Row label="Copy of every email">{settings.bcc ?? 'No copy'}</Row>
            <Row label="Links and pictures" warn={!publicUrlOk}>
              {settings.publicUrl}
              {!publicUrlOk && ' (set PUBLIC_URL=https://zauqframes.com, or pictures and links in emails won’t work)'}
            </Row>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2, alignItems: { sm: 'center' } }}>
            <Button variant="outlined" startIcon={<WifiTetheringOutlinedIcon />} onClick={runCheck} disabled={!configured || checking}>
              {checking ? 'Checking…' : 'Check connection'}
            </Button>
            {!configured && (
              <Typography variant="body2" color="text.secondary">
                Add the settings below first.
              </Typography>
            )}
          </Stack>
          {check && (
            <Alert severity={check.ok ? 'success' : 'error'} sx={{ mt: 2 }}>
              {check.message}
            </Alert>
          )}
        </Section>

        <Section title="Send a test email" subtitle="Uses a sample order, so you can see exactly what customers receive.">
          <Stack component="form" spacing={2} onSubmit={sendTest} noValidate>
            <TextField
              label="Send to"
              type="email"
              value={test.to}
              onChange={(event) => {
                setTest((current) => ({ ...current, to: event.target.value }));
                setError({});
              }}
              error={Boolean(error.to)}
              helperText={error.to}
              required
            />
            <TextField select label="Which email" value={test.status} onChange={(event) => setTest((current) => ({ ...current, status: event.target.value }))}>
              {settings.statuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {ORDER_STATUS[status]?.label ?? status}
                </MenuItem>
              ))}
            </TextField>
            <Box>
              <Button type="submit" variant="contained" startIcon={<ForwardToInboxOutlinedIcon />} disabled={!configured || sending}>
                {sending ? 'Sending…' : 'Send test email'}
              </Button>
            </Box>
            {sent && <Alert severity={sent.ok ? 'success' : 'error'}>{sent.message}</Alert>}
          </Stack>
        </Section>
      </Box>

      <Section
        sx={{ mt: 3 }}
        title={configured ? 'Changing the settings' : 'How to turn email on'}
        subtitle="The SMTP login lives only in the server’s settings file, so it can never leak from this page."
      >
        <Stack spacing={2}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
              1. On the server (in MobaXterm), open the settings file:
            </Typography>
            <Code>nano /var/www/zauq-frames/server/.env</Code>
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
              2. Add these lines with your mail account’s details (this example is a Gmail account):
            </Typography>
            <Code>{ENV_EXAMPLE}</Code>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              For Gmail, SMTP_PASS is an App Password (Google Account → Security → 2-Step Verification → App passwords), not your normal password. Another
              provider gives you its own SMTP server, port, username and password: use those. Port 465 needs SMTP_SECURE=true; port 587 needs false. Save with
              Ctrl+O, Enter, then Ctrl+X.
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
              3. Restart the shop so it reads the new settings:
            </Typography>
            <Code>sudo systemctl restart zauq-frames</Code>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <CheckCircleOutlineIcon fontSize="small" color="success" />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              4. Reload this page, press Check connection, then send yourself a test email.
            </Typography>
          </Stack>
        </Stack>
      </Section>
    </>
  );
}

export default function EmailPage() {
  const query = useData('/email');
  return (
    <>
      <PageHeader title="Email" subtitle="Customers are emailed when they order and each time you change its status. You’re emailed the moment an order comes in." />
      <Loader query={query} label="Loading the email settings…">
        {(settings) => <EmailSettings settings={settings} />}
      </Loader>
    </>
  );
}
