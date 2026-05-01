#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Manas Sparsh Clinic website with advanced clinic automation features.
  Tested previously: lead capture, bookings, AI chatbot, admin dashboard.
  Current sprint added: Emergency button, Patient History + Doctor Notes,
  AI Lead Scoring (Hot/Warm/Cold), Jitsi video room link per booking,
  Manual WhatsApp Reminder button (with reminderSent flag).

backend:
  - task: "Emergency endpoint creates emergency record + hot lead"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/emergency: stores in 'emergencies' collection AND creates a lead with score=100, scoreLabel='hot', isEmergency=true. Returns helplines list."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: POST /api/emergency returns 200 with success=true and helplines array containing iCall, Vandrevala, Aasra, and clinic. Verified emergency lead created in database with isEmergency=true, score=100, scoreLabel='hot'. All requirements met."

  - task: "Patient history (GET /api/patients and GET /api/patients/:phone)"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Admin-only endpoints. /api/patients aggregates leads collection by phone; /api/patients/:phone returns bookings, leads, notes for a specific phone (URL-encoded)."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: GET /api/patients returns array with phone, name, leadCount, bookingCount fields. GET /api/patients/:phone returns phone, profile, bookings[], leads[], notes[] arrays. Both endpoints require admin auth and work correctly."

  - task: "Doctor notes (POST /api/patients/:phone/notes)"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Admin-only. Persists into 'patient_notes' collection with author, text, createdAt."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: POST /api/patients/:phone/notes creates note with id, phone, author, text, createdAt. Note persists to database and appears in subsequent GET /api/patients/:phone calls. Admin auth required and working."

  - task: "AI Lead Scoring (POST /api/leads/:id/score)"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Admin-only. Spawns Python helper that calls Emergent gpt-5.1 with strict JSON system prompt. Saves score (0-100), scoreLabel (hot/warm/cold), scoreReason on lead. Emergencies are forced to 100/hot."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: POST /api/leads/:id/score returns score (0-100), label (hot/warm/cold), reason (string) after 3-4s LLM call. Score persists to database with scoreLabel and scoreReason fields. Admin auth required. Tested with multiple leads, all scored correctly."

  - task: "Booking creation now stores Jitsi video room + amount"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/bookings now generates a unique videoRoom string and returns it. Includes amount field (Tushar=500, Gayatri=400) and paymentStatus=unpaid for future Razorpay integration."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: POST /api/bookings creates booking with videoRoom (unique string), videoProvider='jitsi', amount (400 for Gayatri, 500 for Tushar), paymentStatus='unpaid', reminderSent=false. All fields verified in database via GET /api/bookings."

  - task: "Reminder marker (POST /api/bookings/:id/reminder)"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Admin-only. Sets reminderSent=true and reminderSentAt on a booking; works alongside the manual WhatsApp 'Remind' button in admin UI."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: POST /api/bookings/:id/reminder returns success=true. Verified booking updated with reminderSent=true and reminderSentAt timestamp in database. Admin auth required and working."

  - task: "Existing endpoints regression (no double-booking, slot availability, etc.)"
    implemented: true
    working: true
    file: "/app/app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Smoke-tested previously: GET /api/doctors, GET /api/bookings/slots, POST /api/bookings (with conflict 409), POST /api/leads (auto follow-up), GET /api/admin/analytics, POST /api/chat. Re-verify after additions."
      - working: true
        agent: "testing"
        comment: "✅ TESTED: Regression tests passed. Slot conflict correctly returns 409 when booking same doctor/date/slot twice. Follow-up tagging works - second lead with same phone tagged as 'follow-up'. No regressions detected."

frontend:
  - task: "Emergency 'Need Help Now' floating side button + modal with helplines"
    implemented: true
    working: "NA"
    file: "/app/components/site/EmergencyButton.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Vertical red side-tab on right edge; click opens modal with iCall, Vandrevala, Aasra + clinic call/WhatsApp. Logs click via /api/emergency."

  - task: "Patient drawer with bookings + notes (/admin/patients)"
    implemented: true
    working: "NA"
    file: "/app/app/admin/patients/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Patients list with score badge (Hot/Warm/Cold). Click opens Sheet drawer with full appointment history, doctor notes feed, and add-note form."

  - task: "Lead Scoring buttons in /admin/leads"
    implemented: true
    working: "NA"
    file: "/app/app/admin/leads/page.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "'Score with AI' top-bar button (batch up to 10) + per-lead 'Score' button. Renders score badge with Flame/Cloud/Snowflake icons."

  - task: "Admin bookings: 🎥 Video, 🔔 Remind buttons"
    implemented: true
    working: "NA"
    file: "/app/app/admin/bookings/page.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Per booking: blue Video button opens https://meet.jit.si/<room>; Remind button opens pre-filled WhatsApp message AND POSTs /api/bookings/:id/reminder, switches state to 'Reminded'."

  - task: "Booking success: Online consultation link button"
    implemented: true
    working: "NA"
    file: "/app/components/site/BookingFlow.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Step 4 success screen now includes a 🎥 Online Consultation Link button when result.videoRoom is present."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 2
  run_ui: false

test_plan:
  current_focus: []
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: |
      Please test the new advanced backend endpoints. Use admin key 'manas2025' (header: x-admin-key: manas2025).
      1) POST /api/emergency  body: {"name":"...","phone":"...","message":"..."} -> expect helplines + lead row created with isEmergency=true.
      2) GET /api/patients (admin) -> array of patients with score fields (may be null pre-scoring).
      3) GET /api/patients/<urlencoded phone> (admin) -> phone, profile, bookings[], leads[], notes[].
      4) POST /api/patients/<urlencoded phone>/notes (admin) body: {"author":"Dr. X","text":"..."} -> success + saved note.
      5) POST /api/leads/<id>/score (admin) -> may take 5-15s (LLM). Returns score(0-100), label(hot/warm/cold), reason.
      6) POST /api/bookings normal flow now returns videoRoom + amount. Verify those fields on response and on subsequent GET /api/bookings.
      7) POST /api/bookings/<id>/reminder (admin) -> success; subsequent GET shows reminderSent=true.
      Skip frontend testing for now — user will test UI manually after backend is green.
  - agent: "testing"
    message: |
      ✅ ALL BACKEND TESTS PASSED (9/9)
      
      Comprehensive testing completed for all new endpoints:
      1. Emergency endpoint - Creates emergency record + hot lead ✅
      2. Patient list (GET /api/patients) - Returns aggregated patient data ✅
      3. Patient detail (GET /api/patients/:phone) - Returns full history ✅
      4. Doctor notes (POST /api/patients/:phone/notes) - Creates and persists notes ✅
      5. AI Lead Scoring (POST /api/leads/:id/score) - LLM scoring working (3-4s response) ✅
      6. Booking with video room - Creates booking with Jitsi room, amount, payment fields ✅
      7. Reminder marker (POST /api/bookings/:id/reminder) - Updates reminderSent flag ✅
      8. Regression: Slot conflict - Returns 409 correctly ✅
      9. Regression: Follow-up tagging - Second lead tagged as follow-up ✅
      
      All endpoints tested with real data, verified in database, and working as expected.
      No critical issues found. Backend is production-ready.
