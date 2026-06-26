# Meeting/Booking Calendar Integration Guide

## Overview
Your Personal Assistant needs to display and manage client bookings. This guide compares Cal.com (your current choice) with alternatives and shows integration methods for each.

---

## Quick Comparison: Cal.com vs Alternatives

| Platform | API | Ease | Cost | Self-Host | Recommendation |
|----------|:-:|:-:|:-:|:-:|---|
| **Cal.com** ⭐ | ✅ Yes | Medium | Free/Pro | ✅ Yes | Best for custom integration |
| **Calendly** | ✅ Yes | Easy | Free/$14/mo | ❌ No | Best for simplicity |
| **Acuity Scheduling** | ✅ Yes | Easy | $14/mo | ❌ No | Best for services/consultants |
| **Stripe Booking** | ⚠️ Limited | Easy | Free | ❌ No | Only if using Stripe |
| **Open Source (FOSS)** | ✅ Yes | Hard | Free | ✅ Yes | Best for privacy |

---

## 1. Cal.com (Your Current Choice)

### Why Cal.com is Good
- **Open-source**: you can self-host if needed
- **API available**: can embed bookings, fetch data, webhooks
- **Team features**: share calendar, team meetings, round-robin
- **Customizable**: design your own booking page
- **Free tier**: generous (unlimited meetings for basic features)

### Integration Method

#### Option A: Embed Cal.com Button/Widget in Dashboard

```html
<!-- Add to your React dashboard -->
<iframe
  src="https://cal.com/yourname"
  style={{ width: '100%', height: '600px', border: 'none' }}
/>
```

**Pros**: Easy, no backend needed, Cal.com handles everything
**Cons**: Limited customization, shows Cal.com branding

#### Option B: Use Cal.com API (Advanced)

**Base URL**: `https://api.cal.com/v1`

**Required**: API key from Cal.com dashboard → Settings → API → Generate Key

**1. Fetch your availability**
```bash
curl -X GET "https://api.cal.com/v1/availability" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**2. Create a booking programmatically**
```bash
curl -X POST "https://api.cal.com/v1/bookings" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "eventTypeId": 123,
    "start": "2024-06-20T10:00:00Z",
    "end": "2024-06-20T10:30:00Z",
    "name": "Client Name",
    "email": "client@example.com"
  }'
```

**3. Listen for webhook notifications**
```json
{
  "type": "BOOKING_CREATED",
  "data": {
    "booking": {
      "id": 123,
      "startTime": "2024-06-20T10:00:00Z",
      "userId": 456,
      "userName": "yourname",
      "attendees": [{"name": "Client", "email": "client@example.com"}]
    }
  }
}
```

**Backend Implementation** (Node.js)
```typescript
// GET /api/bookings - fetch all bookings
async function getCalComBookings(apiKey: string) {
  const response = await fetch('https://api.cal.com/v1/bookings', {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  });
  return response.json();
}

// POST /api/webhooks/cal - receive booking updates
app.post('/api/webhooks/cal', (req, res) => {
  const event = req.body;
  
  if (event.type === 'BOOKING_CREATED') {
    const booking = event.data.booking;
    
    // Store in your DB
    db.query(
      'INSERT INTO bookings (id, client_name, client_email, start_time) VALUES ($1, $2, $3, $4)',
      [booking.id, booking.attendees[0].name, booking.attendees[0].email, booking.startTime]
    );
    
    // Alert user on dashboard
    sendNotification(booking.userName, `New booking from ${booking.attendees[0].name}`);
  }
  
  res.json({ ok: true });
});

// Show on dashboard
app.get('/api/dashboard/upcoming-bookings', async (req, res) => {
  const bookings = await db.query(
    'SELECT * FROM bookings WHERE start_time > NOW() ORDER BY start_time ASC LIMIT 5'
  );
  res.json(bookings.rows);
});
```

### Integration Steps
1. Create Cal.com account (free tier)
2. Create event types (30-min calls, 1-hour consultation, etc.)
3. Generate API key from settings
4. Either:
   - **Simple**: embed iframe in dashboard
   - **Advanced**: connect API to fetch bookings, listen for webhooks
5. Store bookings in your database
6. Show upcoming bookings in dashboard widget

### Cal.com Challenges
- API documentation could be better
- Free tier limited (no team features until paid)
- Webhooks sometimes unreliable (may need polling as fallback)
- No built-in CRM features

### Complexity: **Low-Medium**

---

## 2. Calendly (Easy Alternative)

### Why Calendly is Good
- **Simplest integration**: just embed on website
- **No setup needed**: calendar auto-syncs with Google/Outlook
- **Client friendly**: most people recognize Calendly
- **API available**: if you need advanced features

### Integration Method

#### Option A: Embed Calendly Link
```html
<a href="https://calendly.com/yourname">Book a meeting</a>

<!-- Or use their official embed widget -->
<div class="calendly-inline-widget" 
     data-url="https://calendly.com/yourname?hide_event_type_details=1&hide_gdpr_banner=1">
</div>
<script type="text/javascript" src="https://assets.calendly.com/assets/external/widget.js"></script>
```

#### Option B: Fetch Bookings via API

```bash
curl -X GET "https://calendly.com/api/v1/users/me/scheduled_events" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Backend** (Node.js)
```typescript
async function getCalendlyBookings(token: string) {
  const response = await fetch('https://calendly.com/api/v1/users/me/scheduled_events', {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await response.json();
  return data.collection; // array of bookings
}
```

### Calendly + Dashboard
1. Get OAuth token from Calendly
2. Poll API every 5 minutes for new bookings
3. Store in your database
4. Show upcoming meetings on dashboard
5. Optional: embed Calendly widget for direct booking

### Calendly Challenges
- Limited customization (their branding)
- API is read-only for bookings (can't create bookings via API)
- Requires manual scheduling, less flexible

### Complexity: **Low**

---

## 3. Acuity Scheduling (Pro Alternative for Services)

### Why Acuity is Good
- Designed for service providers / consultants
- Built-in payments (Stripe, Square)
- Advanced features: custom forms, client management, proposals
- API is comprehensive

### Integration Method

```bash
# Get API credentials from Acuity settings

# Fetch scheduled appointments
curl -X GET "https://secure.acuityscheduling.com/api/v1/appointments" \
  -u "YOUR_USER_ID:YOUR_API_KEY"

# Example response
{
  "appointments": [
    {
      "id": 123,
      "clientName": "John Doe",
      "email": "john@example.com",
      "datetime": "2024-06-20T10:00:00",
      "duration": 30,
      "type": "Consultation"
    }
  ]
}
```

### Backend Integration
```typescript
async function getAcuityAppointments(userId: string, apiKey: string) {
  const auth = Buffer.from(`${userId}:${apiKey}`).toString('base64');
  
  const response = await fetch('https://secure.acuityscheduling.com/api/v1/appointments', {
    headers: { 'Authorization': `Basic ${auth}` },
  });
  
  return response.json();
}
```

### Acuity + Dashboard
1. Get API credentials from Acuity
2. Fetch appointments on dashboard load
3. Show upcoming consultations, paid meetings, proposals
4. Optional: embed Acuity booking widget

### Acuity Challenges
- Not open-source
- Pricing starts at $14/month
- API documentation moderate

### Complexity: **Low-Medium**

---

## 4. FOSS Alternative: Rallly or OpenSlides (Self-Hosted)

### Why FOSS?
- Complete control
- No monthly fees
- Can be hosted on your own server
- Good for privacy-conscious users

### Options

#### Rallly (Meeting scheduling)
- Self-hosted scheduling polls
- Good for group meetings
- Simple to integrate

#### Cal.com Self-Hosted
- Full control
- Deploy on your own server
- All features work locally

**Self-hosting Cal.com:**
```bash
# Using Docker
docker run -e DATABASE_URL=postgresql://... \
  -e NEXTAUTH_SECRET=your-secret \
  -p 3000:3000 \
  calcom/cal.com

# Now Cal.com runs on http://localhost:3000
# Point your dashboard to it
```

### FOSS Challenges
- Requires server management
- Database maintenance
- More complex setup

### Complexity: **High**

---

## Recommendation for Your Dashboard

### Best Overall: **Cal.com**
✅ You already use it
✅ Open-source (can self-host later)
✅ Good API
✅ Free tier covers most features
✅ Can embed in dashboard or use API

### If You Want Simplicity: **Calendly**
✅ Easiest to set up
✅ Embed link or iframe
✅ No backend needed
❌ Less customizable

### If You Need Advanced Features: **Acuity Scheduling**
✅ Built for consultants
✅ Payments included
✅ Client management
❌ Monthly cost

---

## Integration with Personal Assistant System

### Architecture

```
┌─────────────────────────┐
│   Dashboard            │
│  (React Component)     │
│  [Booking Widget]      │
└────────┬────────────────┘
         │
         ├─ Option 1: Direct embed
         │   Cal.com iframe
         │
         └─ Option 2: Via API
            ┌──────────────────────┐
            │  Backend (Node.js)   │
            │  /api/bookings       │
            │  /api/webhooks       │
            └────────┬─────────────┘
                     │
            ┌────────▼─────────────┐
            │  Cal.com API         │
            │  Calendly API        │
            │  Acuity API          │
            └────────┬─────────────┘
                     │
            ┌────────▼─────────────┐
            │  PostgreSQL          │
            │  bookings table      │
            └──────────────────────┘
```

### Database Schema

```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY,
  external_id varchar,          -- Cal.com/Calendly booking ID
  provider varchar,             -- 'calcom', 'calendly', 'acuity'
  client_name varchar,
  client_email varchar,
  meeting_type varchar,         -- 'consultation', 'call', etc.
  start_time timestamp,
  end_time timestamp,
  duration_minutes int,
  status varchar,               -- pending, confirmed, completed, cancelled
  notes text,
  payment_status varchar NULLABLE,  -- pending, paid, refunded
  created_at timestamp,
  updated_at timestamp
);
```

### Dashboard Widget

```typescript
// components/BookingsWidget.tsx
export default function BookingsWidget() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // Fetch upcoming bookings
    fetch('/api/bookings?limit=5&sort=upcoming')
      .then(r => r.json())
      .then(data => setBookings(data));
  }, []);

  return (
    <div className="widget bookings">
      <h3>Upcoming Client Meetings</h3>
      {bookings.map(booking => (
        <div key={booking.id} className="booking-item">
          <div>{booking.client_name}</div>
          <div>{new Date(booking.start_time).toLocaleString()}</div>
          <div>{booking.duration_minutes} min</div>
          <a href={`mailto:${booking.client_email}`}>Email</a>
        </div>
      ))}
    </div>
  );
}
```

---

## Recommended Implementation Plan

### Phase 1: Basic Integration (1 week)
1. Choose booking platform (recommend: **Cal.com**)
2. Generate API key / OAuth token
3. Create `bookings` table in database
4. Set up webhook listener for booking events
5. Build dashboard booking widget
6. Manual test with a real booking

### Phase 2: Advanced Features (2 weeks, optional)
1. Add booking management (edit, cancel, reschedule)
2. Sync with Google Calendar / Outlook
3. Payment integration (if needed)
4. Client notifications
5. Analytics: booking trends, conversion rate

### Phase 3: Full Integration (optional)
1. Full embed Cal.com inside dashboard (no redirect)
2. Real-time booking notifications
3. Team/staff scheduling
4. Custom form fields

---

## Integration Checklist

- [ ] Choose booking platform
- [ ] Create account and event types
- [ ] Generate API key / OAuth token
- [ ] Create bindings table in database
- [ ] Set up webhook endpoint
- [ ] Build dashboard widget
- [ ] Test with real booking
- [ ] Set up notifications (email/push)
- [ ] Add to sync schedule (poll API every 5 min)

---

## Cost Comparison

| Platform | Bookings/mo | Cost | Payment Processing | Best For |
|----------|:-:|:-:|:-:|---|
| Cal.com Free | Unlimited | $0 | No | Getting started |
| Cal.com Pro | Unlimited | $12/mo | Stripe | Growing consultants |
| Calendly | 100+ | $14/mo | Via Stripe | Simple scheduling |
| Acuity Scheduling | Unlimited | $14/mo | Built-in | Service providers |
| FOSS (self-hosted) | Unlimited | $0 | No | Privacy-focused |

**Recommendation**: Start with **Cal.com Free**, upgrade to Pro ($12/mo) if you need payments.

---

## Next Steps

1. Confirm: Are you using Cal.com Pro or Free tier?
2. Do you need payment processing, or just scheduling?
3. Want the simplest integration (iframe embed) or full API control?
4. Should booking confirmations trigger alerts in the dashboard?

Once you pick, I can:
- Build the complete backend API integration
- Create the dashboard widget
- Set up webhook listeners
- Add booking notifications
