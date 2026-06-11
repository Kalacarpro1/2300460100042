# Notification System Design

**Project:** AffordMed Notification System  
**Track:** Frontend (React + TypeScript)  
**Author:** _(your name / roll number)_

---

## Overview

The Notification System is responsible for delivering real-time alerts and updates to users of the AffordMed platform. It covers patient status changes, appointment reminders, critical health alerts, and system-level messages.

All components in this system use the **Logging Middleware** to record every significant event.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                  │
│                                                     │
│  ┌─────────────┐     ┌──────────────────────────┐  │
│  │ Notification │     │     Logging Middleware   │  │
│  │   Center UI  │────▶│  log(stack,level,pkg,msg)│  │
│  └──────┬──────┘     └──────────────────────────┘  │
│         │                        │                  │
│         ▼                        ▼                  │
│  ┌─────────────┐     ┌──────────────────────────┐  │
│  │ Notification │     │  Evaluation Service API  │  │
│  │    Store     │     │  POST /evaluation-service│  │
│  └──────┬──────┘     │         /logs            │  │
│         │             └──────────────────────────┘  │
└─────────┼───────────────────────────────────────────┘
          │ REST / WebSocket
┌─────────▼───────────────────────────────────────────┐
│                   Backend (Node.js)                 │
│                                                     │
│  ┌──────────────┐    ┌──────────────────────────┐  │
│  │ Notification  │    │    Notification Queue    │  │
│  │   Controller │───▶│   (In-memory / Redis)    │  │
│  └──────────────┘    └──────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## Notification Types

| Type | Trigger | Priority | Channel |
|------|---------|----------|---------|
| `PATIENT_CRITICAL` | Patient status → critical | HIGH | In-app + Badge |
| `APPOINTMENT_REMINDER` | 24h before appointment | MEDIUM | In-app |
| `STATUS_UPDATE` | Patient status change | MEDIUM | In-app |
| `SYSTEM_ALERT` | System error or downtime | HIGH | In-app + Banner |
| `LAB_RESULT` | New lab result available | MEDIUM | In-app |

---

## Data Model

```typescript
interface Notification {
  id: string;
  type: "PATIENT_CRITICAL" | "APPOINTMENT_REMINDER" | "STATUS_UPDATE" | "SYSTEM_ALERT" | "LAB_RESULT";
  title: string;
  message: string;
  patientId?: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  read: boolean;
  createdAt: string;
}
```

---

## Frontend Components

### `notification_app_fe/`

```
src/
  components/
    NotificationBell.tsx     ← Badge icon with unread count
    NotificationPanel.tsx    ← Slide-out panel showing all notifications
    NotificationItem.tsx     ← Individual notification card
  hooks/
    useNotifications.ts      ← Fetch, mark-read, subscribe to updates
  store/
    notificationStore.ts     ← Global state for notifications
  api/
    notifications.ts         ← API calls to backend
  pages/
    NotificationCenterPage.tsx ← Full notification history page
```

Every component uses the logging middleware:
```typescript
// Example
logger.info("component", "NotificationPanel: user opened notification panel");
logger.warn("component", "NotificationBell: 3 unread critical alerts");
logger.info("hook", "useNotifications: marked notification id=N001 as read");
```

---

## Backend API Endpoints

### `notification_app_be/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notifications` | Fetch all notifications for current user |
| `PATCH` | `/api/notifications/:id/read` | Mark a notification as read |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read |
| `POST` | `/api/notifications` | Create a new notification (internal) |
| `DELETE` | `/api/notifications/:id` | Delete a notification |

---

## Logging Strategy

All events in the notification system are logged using the shared middleware:

```typescript
// Notification fetched
logger.info("api", "fetchNotifications: loaded 5 unread notifications");

// Critical alert received
logger.fatal("component", "NotificationBell: CRITICAL alert received for patient P004 Sunita Reddy");

// User interaction
logger.info("component", "NotificationItem: user dismissed notification id=N002");

// Mark as read
logger.debug("hook", "useNotifications: marking notification id=N001 as read");

// Backend error
logger.error("api", "fetchNotifications: request failed - network timeout after 5000ms");
```

---

## State Flow

```
App loads
   │
   ▼
useNotifications hook mounts
   │── logger.trace("hook", "useNotifications: mounted")
   │
   ▼
fetchNotifications() called
   │── logger.info("api", "fetchNotifications: initiating request")
   │
   ▼
Notifications stored in state
   │── logger.debug("hook", "X notifications loaded into state")
   │
   ▼
NotificationBell renders with badge count
   │── logger.warn if critical alerts exist
   │
   ▼
User opens NotificationPanel
   │── logger.info("component", "panel opened")
   │
   ▼
User clicks notification → marked as read
       └── logger.info("hook", "marked as read: id=...")
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript |
| State | React useState / custom hooks |
| API calls | fetch (native) |
| Logging | Custom `log()` middleware |
| Backend | Node.js + Express |
| Styling | Inline styles (no CSS framework) |

---

## Setup Instructions

### Frontend
```bash
cd notification_app_fe
npm install
npm run dev
```

### Backend
```bash
cd notification_app_be
npm install
npm run dev
```

---

## Key Design Decisions

1. **No `console.log` anywhere** — all logging goes through the `log()` middleware per assignment requirements.
2. **Pre-authorised users** — no login/registration needed per assignment spec.
3. **Shared logging middleware** — the same `log()` function from `logging_middleware/` is reused across both frontend and backend.
4. **Real-time feel** — notifications use polling (every 30s) to simulate live updates without requiring WebSocket infrastructure.
