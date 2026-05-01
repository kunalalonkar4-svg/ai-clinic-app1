#!/usr/bin/env python3
"""
Backend API tests for Manas Sparsh Clinic
Tests the new endpoints added in the latest sprint
"""

import requests
import json
import time
import random
from datetime import datetime, timedelta
from urllib.parse import quote

# Configuration
BASE_URL = "https://psychiatry-wellness.preview.emergentagent.com/api"
ADMIN_KEY = "manas2025"
HEADERS_ADMIN = {"x-admin-key": ADMIN_KEY, "Content-Type": "application/json"}
HEADERS_PUBLIC = {"Content-Type": "application/json"}

# Generate unique test data using timestamp
TIMESTAMP = str(int(time.time()))[-6:]
TEST_PHONE_EMERGENCY = f"+9199000{TIMESTAMP}"
TEST_PHONE_NEW_BOOKING = f"+9199001{TIMESTAMP}"
TEST_PHONE_EXISTING = "+919876543210"  # Should have existing data from seeding

def print_test_header(test_name):
    print(f"\n{'='*80}")
    print(f"TEST: {test_name}")
    print(f"{'='*80}")

def print_success(message):
    print(f"✅ SUCCESS: {message}")

def print_error(message):
    print(f"❌ ERROR: {message}")

def print_info(message):
    print(f"ℹ️  INFO: {message}")

def get_tomorrow_date():
    """Get tomorrow's date, skip if Sunday"""
    tomorrow = datetime.now() + timedelta(days=1)
    # Skip Sunday (weekday 6)
    if tomorrow.weekday() == 6:
        tomorrow = tomorrow + timedelta(days=1)
    return tomorrow.strftime("%Y-%m-%d")

def test_emergency_endpoint():
    """Test 1: POST /api/emergency"""
    print_test_header("Emergency Endpoint")
    
    try:
        payload = {
            "name": "E2E Test User",
            "phone": TEST_PHONE_EMERGENCY,
            "message": "urgent help needed"
        }
        
        print_info(f"Sending POST to {BASE_URL}/emergency")
        response = requests.post(f"{BASE_URL}/emergency", json=payload, headers=HEADERS_PUBLIC)
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        # Verify response structure
        if not data.get("success"):
            print_error("Response success field is not true")
            return False
        
        helplines = data.get("helplines", [])
        if not isinstance(helplines, list) or len(helplines) == 0:
            print_error("Helplines is not a non-empty array")
            return False
        
        # Check for required helplines
        helpline_names = [h.get("name", "") for h in helplines]
        if "iCall (TISS)" not in helpline_names:
            print_error("iCall helpline not found")
            return False
        if "Vandrevala Foundation" not in helpline_names:
            print_error("Vandrevala helpline not found")
            return False
        
        print_success("Emergency endpoint returned success with helplines")
        
        # Now verify a lead was created with isEmergency=true and scoreLabel='hot'
        print_info("Verifying emergency lead was created...")
        time.sleep(1)  # Give DB time to write
        
        leads_response = requests.get(f"{BASE_URL}/leads", headers=HEADERS_ADMIN)
        if leads_response.status_code != 200:
            print_error(f"Failed to fetch leads: {leads_response.status_code}")
            return False
        
        leads_data = leads_response.json()
        leads = leads_data.get("items", [])
        
        # Find the emergency lead
        emergency_lead = None
        for lead in leads:
            if lead.get("phone") == TEST_PHONE_EMERGENCY and lead.get("isEmergency"):
                emergency_lead = lead
                break
        
        if not emergency_lead:
            print_error("Emergency lead not found in leads collection")
            return False
        
        if emergency_lead.get("scoreLabel") != "hot":
            print_error(f"Emergency lead scoreLabel is '{emergency_lead.get('scoreLabel')}', expected 'hot'")
            return False
        
        if emergency_lead.get("score") != 100:
            print_error(f"Emergency lead score is {emergency_lead.get('score')}, expected 100")
            return False
        
        print_success("Emergency lead created with isEmergency=true, score=100, scoreLabel='hot'")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_patients_list():
    """Test 2: GET /api/patients (admin)"""
    print_test_header("Patients List Endpoint")
    
    try:
        print_info(f"Sending GET to {BASE_URL}/patients")
        response = requests.get(f"{BASE_URL}/patients", headers=HEADERS_ADMIN)
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        items = data.get("items", [])
        
        print_info(f"Found {len(items)} patients")
        
        if len(items) == 0:
            print_error("No patients found (expected at least seeded data)")
            return False
        
        # Verify structure of first item
        first_patient = items[0]
        required_fields = ["phone", "name", "leadCount", "bookingCount"]
        for field in required_fields:
            if field not in first_patient:
                print_error(f"Missing field '{field}' in patient item")
                return False
        
        print_info(f"Sample patient: {json.dumps(first_patient, indent=2)}")
        print_success(f"Patients list returned {len(items)} patients with correct structure")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_patient_detail():
    """Test 3: GET /api/patients/:phone (admin)"""
    print_test_header("Patient Detail Endpoint")
    
    try:
        encoded_phone = quote(TEST_PHONE_EXISTING)
        print_info(f"Sending GET to {BASE_URL}/patients/{encoded_phone}")
        response = requests.get(f"{BASE_URL}/patients/{encoded_phone}", headers=HEADERS_ADMIN)
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        # Verify structure
        if data.get("phone") != TEST_PHONE_EXISTING:
            print_error(f"Phone mismatch: got {data.get('phone')}, expected {TEST_PHONE_EXISTING}")
            return False
        
        if "profile" not in data:
            print_error("Missing 'profile' field")
            return False
        
        if "bookings" not in data or not isinstance(data["bookings"], list):
            print_error("Missing or invalid 'bookings' field")
            return False
        
        if "leads" not in data or not isinstance(data["leads"], list):
            print_error("Missing or invalid 'leads' field")
            return False
        
        if "notes" not in data or not isinstance(data["notes"], list):
            print_error("Missing or invalid 'notes' field")
            return False
        
        bookings_count = len(data["bookings"])
        leads_count = len(data["leads"])
        notes_count = len(data["notes"])
        
        print_info(f"Patient has {bookings_count} bookings, {leads_count} leads, {notes_count} notes")
        
        if bookings_count == 0:
            print_error(f"Expected at least 1 booking for {TEST_PHONE_EXISTING}")
            return False
        
        if leads_count == 0:
            print_error(f"Expected at least 1 lead for {TEST_PHONE_EXISTING}")
            return False
        
        print_success(f"Patient detail returned with bookings={bookings_count}, leads={leads_count}, notes={notes_count}")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_patient_notes():
    """Test 4: POST /api/patients/:phone/notes (admin)"""
    print_test_header("Patient Notes Endpoint")
    
    try:
        encoded_phone = quote(TEST_PHONE_EXISTING)
        payload = {
            "author": "Dr. Tushar",
            "text": "Visit summary line 1 - automated test note"
        }
        
        print_info(f"Sending POST to {BASE_URL}/patients/{encoded_phone}/notes")
        response = requests.post(
            f"{BASE_URL}/patients/{encoded_phone}/notes",
            json=payload,
            headers=HEADERS_ADMIN
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        if not data.get("success"):
            print_error("Response success field is not true")
            return False
        
        note = data.get("note")
        if not note:
            print_error("No note object in response")
            return False
        
        # Verify note structure
        required_fields = ["id", "phone", "author", "text", "createdAt"]
        for field in required_fields:
            if field not in note:
                print_error(f"Missing field '{field}' in note")
                return False
        
        if note["phone"] != TEST_PHONE_EXISTING:
            print_error(f"Note phone mismatch: {note['phone']} != {TEST_PHONE_EXISTING}")
            return False
        
        if note["author"] != "Dr. Tushar":
            print_error(f"Note author mismatch: {note['author']} != Dr. Tushar")
            return False
        
        print_success("Note created successfully")
        
        # Verify note appears in patient detail
        print_info("Verifying note appears in patient detail...")
        time.sleep(1)
        
        detail_response = requests.get(f"{BASE_URL}/patients/{encoded_phone}", headers=HEADERS_ADMIN)
        if detail_response.status_code != 200:
            print_error("Failed to fetch patient detail for verification")
            return False
        
        detail_data = detail_response.json()
        notes = detail_data.get("notes", [])
        
        note_found = False
        for n in notes:
            if n.get("id") == note["id"]:
                note_found = True
                break
        
        if not note_found:
            print_error("Created note not found in patient detail")
            return False
        
        print_success("Note verified in patient detail")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_lead_scoring():
    """Test 5: POST /api/leads/:id/score (admin)"""
    print_test_header("AI Lead Scoring Endpoint")
    
    try:
        # First get a lead to score
        print_info("Fetching leads to find one to score...")
        leads_response = requests.get(f"{BASE_URL}/leads", headers=HEADERS_ADMIN)
        if leads_response.status_code != 200:
            print_error("Failed to fetch leads")
            return False
        
        leads_data = leads_response.json()
        leads = leads_data.get("items", [])
        
        if len(leads) == 0:
            print_error("No leads found to score")
            return False
        
        # Find a lead that hasn't been scored yet (or use any lead)
        lead_to_score = None
        for lead in leads:
            if not lead.get("score"):
                lead_to_score = lead
                break
        
        if not lead_to_score:
            lead_to_score = leads[0]  # Use first lead if all are scored
        
        lead_id = lead_to_score["id"]
        print_info(f"Scoring lead ID: {lead_id}")
        print_info(f"Lead details: name={lead_to_score.get('name')}, phone={lead_to_score.get('phone')}")
        
        print_info(f"Sending POST to {BASE_URL}/leads/{lead_id}/score")
        print_info("This may take 5-20 seconds (LLM call)...")
        
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/leads/{lead_id}/score",
            headers=HEADERS_ADMIN,
            timeout=30
        )
        elapsed = time.time() - start_time
        
        print_info(f"Status Code: {response.status_code} (took {elapsed:.1f}s)")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        if not data.get("success"):
            print_error("Response success field is not true")
            return False
        
        # Verify score fields
        score = data.get("score")
        label = data.get("label")
        reason = data.get("reason")
        
        if score is None or not isinstance(score, (int, float)):
            print_error(f"Invalid score: {score}")
            return False
        
        if score < 0 or score > 100:
            print_error(f"Score out of range: {score}")
            return False
        
        if label not in ["hot", "warm", "cold"]:
            print_error(f"Invalid label: {label}")
            return False
        
        if not reason or not isinstance(reason, str):
            print_error(f"Invalid reason: {reason}")
            return False
        
        print_success(f"Lead scored: score={score}, label={label}, reason={reason}")
        
        # Verify score is saved in database
        print_info("Verifying score is saved in database...")
        time.sleep(1)
        
        leads_response = requests.get(f"{BASE_URL}/leads", headers=HEADERS_ADMIN)
        if leads_response.status_code != 200:
            print_error("Failed to fetch leads for verification")
            return False
        
        leads_data = leads_response.json()
        leads = leads_data.get("items", [])
        
        scored_lead = None
        for lead in leads:
            if lead.get("id") == lead_id:
                scored_lead = lead
                break
        
        if not scored_lead:
            print_error("Lead not found after scoring")
            return False
        
        if scored_lead.get("score") != score:
            print_error(f"Score mismatch in DB: {scored_lead.get('score')} != {score}")
            return False
        
        if scored_lead.get("scoreLabel") != label:
            print_error(f"Label mismatch in DB: {scored_lead.get('scoreLabel')} != {label}")
            return False
        
        print_success("Score verified in database")
        return True
        
    except requests.exceptions.Timeout:
        print_error("Request timed out (>30s)")
        return False
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_booking_with_video_room():
    """Test 6: POST /api/bookings with video room and amount"""
    print_test_header("Booking Creation with Video Room")
    
    try:
        tomorrow = get_tomorrow_date()
        print_info(f"Booking for date: {tomorrow}")
        
        # Use a slot that's less likely to be taken
        test_slot = "18:00"
        
        payload = {
            "name": "Backend Test User",
            "phone": TEST_PHONE_NEW_BOOKING,
            "concern": "sleep issues",
            "doctorId": "gayatri",
            "date": tomorrow,
            "slot": test_slot
        }
        
        print_info(f"Sending POST to {BASE_URL}/bookings")
        response = requests.post(f"{BASE_URL}/bookings", json=payload, headers=HEADERS_PUBLIC)
        
        print_info(f"Status Code: {response.status_code}")
        
        # If slot is taken, try another one
        if response.status_code == 409:
            test_slot = "17:30"
            payload["slot"] = test_slot
            print_info(f"Slot taken, trying {test_slot}...")
            response = requests.post(f"{BASE_URL}/bookings", json=payload, headers=HEADERS_PUBLIC)
            print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        if not data.get("success"):
            print_error("Response success field is not true")
            return False
        
        # Verify response fields
        required_fields = ["bookingRef", "doctorName", "slot", "slotLabel", "autoReply"]
        for field in required_fields:
            if field not in data:
                print_error(f"Missing field '{field}' in response")
                return False
        
        booking_id = data.get("id")
        if not booking_id:
            print_error("No booking ID in response")
            return False
        
        print_success(f"Booking created: ref={data['bookingRef']}, id={booking_id}")
        
        # Now verify the booking in database has videoRoom, videoProvider, amount, paymentStatus, reminderSent
        print_info("Verifying booking details in database...")
        time.sleep(1)
        
        bookings_response = requests.get(f"{BASE_URL}/bookings", headers=HEADERS_ADMIN)
        if bookings_response.status_code != 200:
            print_error("Failed to fetch bookings")
            return False
        
        bookings_data = bookings_response.json()
        bookings = bookings_data.get("items", [])
        
        created_booking = None
        for booking in bookings:
            if booking.get("id") == booking_id:
                created_booking = booking
                break
        
        if not created_booking:
            print_error("Created booking not found in database")
            return False
        
        print_info(f"Booking from DB: {json.dumps(created_booking, indent=2)}")
        
        # Verify video room fields
        if not created_booking.get("videoRoom"):
            print_error("Missing videoRoom field")
            return False
        
        if created_booking.get("videoProvider") != "jitsi":
            print_error(f"videoProvider is '{created_booking.get('videoProvider')}', expected 'jitsi'")
            return False
        
        # Verify payment fields
        amount = created_booking.get("amount")
        if not isinstance(amount, (int, float)):
            print_error(f"Invalid amount: {amount}")
            return False
        
        # Gayatri should be 400, Tushar should be 500
        if payload["doctorId"] == "gayatri" and amount != 400:
            print_error(f"Amount for Gayatri is {amount}, expected 400")
            return False
        
        if created_booking.get("paymentStatus") != "unpaid":
            print_error(f"paymentStatus is '{created_booking.get('paymentStatus')}', expected 'unpaid'")
            return False
        
        # Verify reminder fields
        if created_booking.get("reminderSent") != False:
            print_error(f"reminderSent is {created_booking.get('reminderSent')}, expected False")
            return False
        
        print_success(f"Booking verified: videoRoom={created_booking['videoRoom']}, videoProvider=jitsi, amount={amount}, paymentStatus=unpaid, reminderSent=false")
        
        # Store booking ID for next test
        global CREATED_BOOKING_ID
        CREATED_BOOKING_ID = booking_id
        
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_booking_reminder():
    """Test 7: POST /api/bookings/:id/reminder (admin)"""
    print_test_header("Booking Reminder Endpoint")
    
    try:
        # Use the booking created in previous test
        if not CREATED_BOOKING_ID:
            print_error("No booking ID from previous test")
            return False
        
        booking_id = CREATED_BOOKING_ID
        print_info(f"Sending POST to {BASE_URL}/bookings/{booking_id}/reminder")
        
        response = requests.post(
            f"{BASE_URL}/bookings/{booking_id}/reminder",
            headers=HEADERS_ADMIN
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected 200, got {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        if not data.get("success"):
            print_error("Response success field is not true")
            return False
        
        print_success("Reminder marked as sent")
        
        # Verify reminderSent is now true in database
        print_info("Verifying reminderSent flag in database...")
        time.sleep(1)
        
        bookings_response = requests.get(f"{BASE_URL}/bookings", headers=HEADERS_ADMIN)
        if bookings_response.status_code != 200:
            print_error("Failed to fetch bookings")
            return False
        
        bookings_data = bookings_response.json()
        bookings = bookings_data.get("items", [])
        
        updated_booking = None
        for booking in bookings:
            if booking.get("id") == booking_id:
                updated_booking = booking
                break
        
        if not updated_booking:
            print_error("Booking not found after reminder")
            return False
        
        if updated_booking.get("reminderSent") != True:
            print_error(f"reminderSent is {updated_booking.get('reminderSent')}, expected True")
            return False
        
        if not updated_booking.get("reminderSentAt"):
            print_error("reminderSentAt is missing")
            return False
        
        print_success(f"Reminder verified: reminderSent=true, reminderSentAt={updated_booking['reminderSentAt']}")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_regression_slot_conflict():
    """Test 8a: Regression - slot conflict returns 409"""
    print_test_header("Regression: Slot Conflict")
    
    try:
        tomorrow = get_tomorrow_date()
        
        # Use a later slot that's less likely to be taken
        test_slot = "19:30"
        
        # Create first booking
        payload1 = {
            "name": "Conflict Test User 1",
            "phone": "+919900000010",
            "concern": "test",
            "doctorId": "tushar",
            "date": tomorrow,
            "slot": test_slot
        }
        
        print_info(f"Creating first booking for {tomorrow} at {test_slot}...")
        response1 = requests.post(f"{BASE_URL}/bookings", json=payload1, headers=HEADERS_PUBLIC)
        
        if response1.status_code != 200:
            # If this slot is also taken, try another one
            test_slot = "19:00"
            payload1["slot"] = test_slot
            print_info(f"Slot taken, trying {test_slot}...")
            response1 = requests.post(f"{BASE_URL}/bookings", json=payload1, headers=HEADERS_PUBLIC)
            
            if response1.status_code != 200:
                print_error(f"First booking failed: {response1.status_code}")
                print_error(f"Response: {response1.text}")
                return False
        
        print_success(f"First booking created at {test_slot}")
        
        # Try to create second booking with same doctor/date/slot
        payload2 = {
            "name": "Conflict Test User 2",
            "phone": "+919900000011",
            "concern": "test",
            "doctorId": "tushar",
            "date": tomorrow,
            "slot": test_slot
        }
        
        print_info("Attempting to create conflicting booking...")
        response2 = requests.post(f"{BASE_URL}/bookings", json=payload2, headers=HEADERS_PUBLIC)
        
        print_info(f"Status Code: {response2.status_code}")
        
        if response2.status_code != 409:
            print_error(f"Expected 409 Conflict, got {response2.status_code}")
            print_error(f"Response: {response2.text}")
            return False
        
        print_success("Slot conflict correctly returned 409")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_regression_follow_up_tagging():
    """Test 8b: Regression - second lead with same phone is tagged as follow-up"""
    print_test_header("Regression: Follow-up Tagging")
    
    try:
        # Use unique phone number for this test
        test_phone = f"+9199002{TIMESTAMP}"
        
        # Create first lead
        payload1 = {
            "name": "Follow-up Test User",
            "phone": test_phone,
            "message": "First contact"
        }
        
        print_info(f"Creating first lead with phone {test_phone}...")
        response1 = requests.post(f"{BASE_URL}/leads", json=payload1, headers=HEADERS_PUBLIC)
        
        if response1.status_code != 200:
            print_error(f"First lead failed: {response1.status_code}")
            print_error(f"Response: {response1.text}")
            return False
        
        data1 = response1.json()
        if data1.get("tag") != "new":
            print_error(f"First lead tag is '{data1.get('tag')}', expected 'new'")
            return False
        
        print_success("First lead created with tag='new'")
        
        # Create second lead with same phone
        time.sleep(1)
        
        payload2 = {
            "name": "Follow-up Test User",
            "phone": test_phone,
            "message": "Second contact"
        }
        
        print_info("Creating second lead with same phone...")
        response2 = requests.post(f"{BASE_URL}/leads", json=payload2, headers=HEADERS_PUBLIC)
        
        if response2.status_code != 200:
            print_error(f"Second lead failed: {response2.status_code}")
            print_error(f"Response: {response2.text}")
            return False
        
        data2 = response2.json()
        if data2.get("tag") != "follow-up":
            print_error(f"Second lead tag is '{data2.get('tag')}', expected 'follow-up'")
            return False
        
        print_success("Second lead correctly tagged as 'follow-up'")
        return True
        
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

# Global variable to store booking ID between tests
CREATED_BOOKING_ID = None

def main():
    print("\n" + "="*80)
    print("MANAS SPARSH CLINIC - BACKEND API TESTS")
    print("Testing new endpoints from latest sprint")
    print("="*80)
    
    results = {}
    
    # Run all tests
    results["Emergency Endpoint"] = test_emergency_endpoint()
    results["Patients List"] = test_patients_list()
    results["Patient Detail"] = test_patient_detail()
    results["Patient Notes"] = test_patient_notes()
    results["AI Lead Scoring"] = test_lead_scoring()
    results["Booking with Video Room"] = test_booking_with_video_room()
    results["Booking Reminder"] = test_booking_reminder()
    results["Regression: Slot Conflict"] = test_regression_slot_conflict()
    results["Regression: Follow-up Tagging"] = test_regression_follow_up_tagging()
    
    # Print summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = 0
    failed = 0
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {test_name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print("\n" + "="*80)
    print(f"Total: {passed + failed} tests | Passed: {passed} | Failed: {failed}")
    print("="*80)
    
    return failed == 0

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
