# Security Specification - Life Expense Tracker

This document presents the security invariants, test payloads ("Dirty Dozen"), and validation rules for the Firestore database.

## 1. Data Invariants

1. **User Ownership**: A transaction document can only be read, created, updated, or deleted by its owner (`resource.data.userId == request.auth.uid`). No user can access or modify other users' transaction data.
2. **Strict Structure**:
   - `id` must match `request.resource.id` and be a valid alphanumeric/dash string.
   - `userId` must strictly equal `request.auth.uid`. Keep it immutable.
   - `amount` must be a positive number.
   - `type` must be exactly `"income"` or `"expense"`.
   - `category` and `description` must have limited lengths.
   - `date` must be a valid ISO-like string.
   - `createdAt` must match `request.time`.
3. **No Unauthenticated Access**: Unauthenticated requests are completely rejected.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following malicious payloads must be rejected by `firestore.rules`:

### 1. Identity Spoofing (Creating database entries for another user)
```json
{
  "id": "tx123",
  "userId": "another_user_uid",
  "amount": 100,
  "type": "expense",
  "category": "Food",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "server_timestamp"
}
```

### 2. Privilege Escalation (Changing owner on update)
```json
// Current is owned by auth.uid -> incoming tries to change userId
{
  "id": "tx123",
  "userId": "attacker_uid",
  "amount": 100,
  "type": "expense",
  "category": "Food"
}
```

### 3. Resource Poisoning (Massive negative amount)
```json
{
  "id": "tx123",
  "userId": "my_uid",
  "amount": -999999,
  "type": "expense",
  "category": "Food",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "server_timestamp"
}
```

### 4. Shadow Field Injection (Adding unauthorized status fields)
```json
{
  "id": "tx123",
  "userId": "my_uid",
  "amount": 100,
  "type": "expense",
  "category": "Food",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "server_timestamp",
  "isAdminApproved": true,
  "isVerifiedByBank": true
}
```

### 5. Type Poisoning (String for amount)
```json
{
  "id": "tx123",
  "userId": "my_uid",
  "amount": "one_hundred_dollars",
  "type": "expense",
  "category": "Food",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "server_timestamp"
}
```

### 6. Invalid Action Modification (Modifying createdAt stamp)
```json
{
  "id": "tx123",
  "userId": "my_uid",
  "amount": 120,
  "type": "expense",
  "category": "Food",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "2000-01-01T00:00:00Z"
}
```

### 7. Denial of Wallet via ID Poisoning (Junk document ID is 10KB)
```
POST /transactions/LONG_JUNK_STRING_OF_10KB
```

### 8. Invalid Category Enums
```json
{
  "id": "tx123",
  "userId": "my_uid",
  "amount": 100,
  "type": "hack",
  "category": "SuperCategory",
  "date": "2026-06-10T12:00:00Z",
  "createdAt": "server_timestamp"
}
```

### 9. Null Byte / Empty Value Injection
```json
{
  "id": "",
  "userId": "my_uid",
  "amount": 0,
  "type": "expense",
  "category": "",
  "date": "",
  "createdAt": "server_timestamp"
}
```

### 10. Blanket Unauthenticated Query Scraping
```
GET /transactions (without auth token)
```

### 11. Cross-User Query Scraping
```
GET /transactions?where(userId != my_uid)
```

### 12. PII Exposure / Leakage Request
```
GET /users/another_uid
```

---

## 3. Security Rules Concept (Phase 3 & 4)

We define firestore security helper functions:
- `isSignedIn()`: Is the request authenticated?
- `isOwner(userId)`: Does the UID match the request's UID?
- `isValidId(id)`: Checks sizes and matches alphanumeric standard.
- `isValidTransaction(data)`: Strictly validates categories, types, schema and boundaries.
