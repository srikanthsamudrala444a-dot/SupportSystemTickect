# Testing Guide

## Backend API Testing

### Using cURL

#### 1. Create a Ticket
```bash
curl -X POST http://localhost:8000/api/tickets/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cannot access billing portal",
    "description": "When I try to click on Billing, I get a 404 error. This started today after the latest update.",
    "category": "billing",
    "priority": "high"
  }'

# Expected: 201 Created with ticket data including ID
```

#### 2. List All Tickets
```bash
curl http://localhost:8000/api/tickets/
```

#### 3. Filter by Status
```bash
curl "http://localhost:8000/api/tickets/?status=open"
```

#### 4. Filter by Category
```bash
curl "http://localhost:8000/api/tickets/?category=technical"
```

#### 5. Filter by Priority
```bash
curl "http://localhost:8000/api/tickets/?priority=critical"
```

#### 6. Search Tickets
```bash
curl "http://localhost:8000/api/tickets/?search=billing"
```

#### 7. Combine Multiple Filters
```bash
curl "http://localhost:8000/api/tickets/?category=technical&priority=high&status=open&search=error"
```

#### 8. Get Statistics
```bash
curl http://localhost:8000/api/tickets/stats/
```

#### 9. Classify a Ticket (LLM)
```bash
curl -X POST http://localhost:8000/api/tickets/classify/ \
  -H "Content-Type: application/json" \
  -d '{"description": "I cannot log into my account with my password"}'

# Expected response:
# {"category": "account", "priority": "high"}
```

#### 10. Update Ticket Status
```bash
# First, create a ticket to get an ID (e.g., ID=1)
curl -X PATCH http://localhost:8000/api/tickets/1/ \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'

# Expected: 200 OK with updated ticket data
```

#### 11. Update Multiple Fields
```bash
curl -X PATCH http://localhost:8000/api/tickets/1/ \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved",
    "priority": "medium"
  }'
```

#### 12. Get Specific Ticket
```bash
curl http://localhost:8000/api/tickets/1/
```

#### 13. Delete Ticket
```bash
curl -X DELETE http://localhost:8000/api/tickets/1/

# Expected: 204 No Content
```

### Using Postman/Insomnia

Create a collection with these requests:

**Environment Variables:**
```
base_url: http://localhost:8000/api/tickets
```

**Requests:**

| Method | Endpoint | Body | Expected Status |
|--------|----------|------|-----------------|
| POST | `{{base_url}}/` | Ticket JSON | 201 |
| GET | `{{base_url}}/` | - | 200 |
| GET | `{{base_url}}/?status=open` | - | 200 |
| GET | `{{base_url}}/1/` | - | 200 |
| PATCH | `{{base_url}}/1/` | Status JSON | 200 |
| DELETE | `{{base_url}}/1/` | - | 204 |
| GET | `{{base_url}}/stats/` | - | 200 |
| POST | `{{base_url}}/classify/` | Description JSON | 200 |

## Frontend Manual Testing

### Test Flow 1: Complete Ticket Creation
1. Go to http://localhost:3000
2. Fill in title: "Test Issue"
3. Fill in description: "This is a test issue"
4. Leave category as "General"
5. Leave priority as "Medium"
6. Click "Submit Ticket"
7. **Expected**: Form clears, success message appears, ticket appears in list

### Test Flow 2: Auto-Classification
1. Go to http://localhost:3000
2. Fill title: "Cannot login to account"
3. Fill description: "I get error when entering password"
4. Click "Auto-Classify"
5. **Expected**: 
   - Loading spinner appears
   - After ~2 seconds, category changes to "Account"
   - Priority changes to "High"

### Test Flow 3: Filtering
1. Create multiple tickets with different categories/priorities
2. Filter by "Technical" category
3. **Expected**: Only technical tickets shown
4. Add priority filter "High"
5. **Expected**: Only technical AND high priority tickets shown
6. Clear filters
7. **Expected**: All tickets shown again

### Test Flow 4: Searching
1. Create ticket with title "Database connection error"
2. Go to search box
3. Type "database"
4. **Expected**: Ticket appears in results
5. Type "connection"
6. **Expected**: Same ticket still appears
7. Type "network"
8. **Expected**: Ticket disappears (not in title or description)

### Test Flow 5: Status Updates
1. Create a ticket
2. In the ticket card, change status from "Open" to "In Progress"
3. **Expected**: Dropdown changes, API call made, success persists
4. Change again to "Resolved"
5. **Expected**: Dropdown updates again

### Test Flow 6: Statistics
1. Create 3 tickets (different priorities/categories)
2. Look at Dashboard Stats on right side
3. **Expected**: Total shows 3
4. Open count shows correct number
5. Breakdowns show correct counts
6. Create another ticket
7. **Expected**: Stats auto-update

### Test Flow 7: Responsive Design
1. Open http://localhost:3000 on desktop
2. Open DevTools (F12)
3. Toggle device toolbar
4. Test different sizes:
   - iPhone 12 (390px)
   - iPad (768px)
   - Desktop (1920px)
5. **Expected**: Layout adapts, no horizontal scroll, readable text

### Test Flow 8: Error Handling
1. Try creating ticket with empty title
2. **Expected**: Error message appears
3. Try creating with title > 200 characters
4. **Expected**: Character counter shows red, error prevents submission
5. Try creating without description
6. **Expected**: Error message appears

### Test Flow 9: Loading States
1. Create ticket with valid data
2. Watch form - "Submitting..." button
3. **Expected**: Button disabled, shows loading text
4. Similar for classify button
5. Similar for refresh buttons

## Database Testing

### Direct Database Queries

```bash
# Connect to database
docker exec -it support_db psql -U postgres -d tickets_db
```

#### View all tickets
```sql
SELECT id, title, category, priority, status, created_at FROM tickets_ticket ORDER BY created_at DESC;
```

#### Count by status
```sql
SELECT status, COUNT(*) FROM tickets_ticket GROUP BY status;
```

#### Check indexes
```sql
SELECT * FROM pg_indexes WHERE tablename = 'tickets_ticket';
```

#### View table structure
```sql
\d tickets_ticket
```

#### Test database constraints
```sql
-- This should fail (no title)
INSERT INTO tickets_ticket (description, category, priority, status) 
VALUES ('Test', 'billing', 'high', 'open');

-- This should succeed
INSERT INTO tickets_ticket (title, description, category, priority, status) 
VALUES ('Valid', 'Test description', 'billing', 'high', 'open');
```

## Automated Testing Scripts

### Create Sample Data
```bash
#!/bin/bash
# save as create_test_data.sh

BASE_URL="http://localhost:8000/api/tickets"

echo "Creating test tickets..."

curl -X POST $BASE_URL/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Billing inquiry","description":"Why was I charged twice?","category":"billing","priority":"high"}'

curl -X POST $BASE_URL/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Login not working","description":"Cannot access account","category":"account","priority":"critical"}'

curl -X POST $BASE_URL/ \
  -H "Content-Type: application/json" \
  -d '{"title":"API error 500","description":"Server returns 500 on POST","category":"technical","priority":"high"}'

curl -X POST $BASE_URL/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Feature request","description":"Add dark mode","category":"general","priority":"low"}'

echo "Done!"
```

Run with: `bash create_test_data.sh`

### Test All Endpoints
```bash
#!/bin/bash
# save as test_all_endpoints.sh

BASE_URL="http://localhost:8000/api/tickets"

echo "Testing: GET /api/tickets/"
curl -s $BASE_URL/ | jq '.'

echo "\nTesting: GET /api/tickets/stats/"
curl -s $BASE_URL/stats/ | jq '.'

echo "\nTesting: POST /api/tickets/classify/"
curl -s -X POST $BASE_URL/classify/ \
  -H "Content-Type: application/json" \
  -d '{"description":"Password not working"}' | jq '.'

echo "\nDone!"
```

## Performance Testing

### Load Testing with Apache Bench
```bash
# Test read performance
ab -n 1000 -c 10 http://localhost:8000/api/tickets/

# Test stats endpoint
ab -n 100 -c 5 http://localhost:8000/api/tickets/stats/
```

### Expected Results
- Avg response time: < 50ms for list
- Avg response time: < 20ms for stats
- No errors (HTTP 200)

### Load Testing with wrk
```bash
# Install: brew install wrk
wrk -t12 -c400 -d30s http://localhost:8000/api/tickets/
```

## Integration Testing

### Test LLM Integration
1. Verify OPENAI_API_KEY is set: `echo $OPENAI_API_KEY`
2. Test classification endpoint:
   ```bash
   curl -X POST http://localhost:8000/api/tickets/classify/ \
     -H "Content-Type: application/json" \
     -d '{"description": "I cannot access the billing section of my account"}'
   ```
3. **Expected**: Returns category and priority (not null)

### Test Database Persistence
1. Create a ticket: `curl -X POST http://localhost:8000/api/tickets/ ...`
2. Note the ticket ID
3. Restart backend: `docker-compose restart backend`
4. Query the ticket: `curl http://localhost:8000/api/tickets/{ID}/`
5. **Expected**: Ticket still exists with same data

### Test Service Health
```bash
# Backend health
curl http://localhost:8000/api/tickets/
echo "Status: $?"  # Should be 0

# Frontend health
curl http://localhost:3000/
echo "Status: $?"  # Should be 0

# Database health
docker exec support_db psql -U postgres -d tickets_db -c "SELECT 1;" 2>/dev/null
echo "Status: $?"  # Should be 0
```

## Browser DevTools Testing

### Console Checks
1. Open http://localhost:3000
2. Open DevTools (F12)
3. Go to Console tab
4. **Expected**: No errors in red
5. Create a ticket
6. **Expected**: No errors logged

### Network Checks
1. Open http://localhost:3000
2. Open DevTools → Network tab
3. Clear network
4. Create ticket
5. **Expected**: 
   - POST to `/api/tickets/` shows 201
   - GET to `/api/tickets/` shows 200
   - No failed requests

### Performance Checks
1. Open DevTools → Performance tab
2. Click record
3. Create ticket through UI
4. Stop recording
5. **Expected**:
   - Page interactive within 1 second
   - No long tasks > 50ms
   - Smooth animations

## Testing Checklist

- [ ] All CRUD operations work
- [ ] Filtering works (category, priority, status)
- [ ] Search works
- [ ] Stats calculate correctly
- [ ] Auto-classification works (with API key)
- [ ] Form validation works
- [ ] Error messages display
- [ ] Responsive design works
- [ ] Database persists data
- [ ] No console errors
- [ ] No network errors
- [ ] Loading states show
- [ ] Success messages show
- [ ] Status updates work
- [ ] Timestamps format correctly
- [ ] Priority colors display correctly

## Debugging Tips

### Frontend Debugging
```javascript
// Add to frontend code to see API calls
console.log('API Response:', response.data);

// Check environment
console.log('API URL:', process.env.REACT_APP_API_URL);

// Check component state
console.log('Filters:', filters);
console.log('Tickets:', tickets);
```

### Backend Debugging
```python
# Add to Django views
import logging
logger = logging.getLogger(__name__)
logger.debug(f"Processing request: {request.data}")

# Check settings
from django.conf import settings
print(f"CORS: {settings.CORS_ALLOWED_ORIGINS}")
print(f"DEBUG: {settings.DEBUG}")
```

### Database Debugging
```bash
# Check last queries
docker exec support_db psql -U postgres -d tickets_db -c "SELECT query FROM pg_stat_statements LIMIT 10;"

# Check slow queries
docker exec support_db psql -U postgres -d tickets_db -c "SELECT * FROM tickets_ticket WHERE created_at > NOW() - INTERVAL '1 hour';"
```

## Testing Report Template

```markdown
# Test Report - [Date]

## Environment
- Frontend: ✓/✗
- Backend: ✓/✗
- Database: ✓/✗

## Feature Tests
- [ ] Create Ticket: ✓/✗
- [ ] List Tickets: ✓/✗
- [ ] Filter Tickets: ✓/✗
- [ ] Search Tickets: ✓/✗
- [ ] Update Status: ✓/✗
- [ ] View Stats: ✓/✗
- [ ] Auto-Classify: ✓/✗

## Issues Found
1. [Issue description]
   - Status: [Open/Fixed]
   - Severity: [Critical/Major/Minor]

## Performance
- Page Load: [X]ms
- API Response: [X]ms
- Stats Calculation: [X]ms

## Browser Support
- Chrome: ✓/✗
- Firefox: ✓/✗
- Safari: ✓/✗
- Mobile Safari: ✓/✗

## Conclusion
[Pass/Fail/Conditional]
```

---

**Happy Testing!** 🧪
