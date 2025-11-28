# Testing Device Controls - Quick Guide

## System Status

✅ Backend: Running on http://localhost:5000  
✅ Frontend: Running on http://localhost:3001  
✅ MongoDB: Connected with 3 demo devices seeded

---

## Login Credentials

```
Email: demo@modutrack.com
Password: demo123
```

---

## What Was Just Fixed

### 1. Power On/Off Button ❌ → ✅

- **Before:** Alert said "Error: Unknown command: power_off"
- **After:** Alert shows "✓ Success: Device powered ON/OFF successfully"
- **Why:** Added power_on and power_off handlers to SNMP manager

### 2. Page Reset on Frequency Change ❌ → ✅

- **Before:** Change frequency → Alert → Click OK → Page resets to initial frequency
- **After:** Change frequency → Alert → Click OK → Frequency stays at new value
- **Why:** State only updates AFTER command succeeds, preventing revert

### 3. Failed Status in Logs ❌ → ✅

- **Before:** All device operations marked as "failed" in logs
- **After:** Operations marked as "success" in logs
- **Why:** Commands now execute correctly and return success response

---

## Test Steps

### Test 1: Power On/Off

1. Open http://localhost:3001
2. Login with credentials above
3. Go to Devices page
4. Click on any device (Modulator, Demodulator, or Radyne)
5. Find the **Power** button (large red/green button)
6. Click it to turn power on
   - ✅ Should see alert: "✓ Success: Device powered ON successfully"
   - ✅ Button should change color (red→green or vice versa)
7. Click again to turn power off
   - ✅ Should see alert: "✓ Success: Device powered OFF successfully"
   - ✅ Button should change back
8. **Repeat multiple times** to ensure consistency

---

### Test 2: Frequency Adjustment

1. From device detail page, find **Frequency Control** section
2. **Method A - Using Slider:**

   - Drag the frequency slider left/right
   - ✅ Should see alert with current frequency
   - ✅ Frequency value should update in display
   - ✅ Page should NOT reset after dismissing alert

3. **Method B - Using Input Field:**

   - Type a new frequency (e.g., 11.8 GHz)
   - ✅ Should see alert with new frequency
   - ✅ Input field should show new value
   - ✅ Page should NOT reset after dismissing alert

4. **Test Edge Cases:**
   - Try frequency < 10.7 GHz (should fail with error)
   - Try frequency > 12.75 GHz (should fail with error)
   - Try valid range 10.7-12.75 GHz (should succeed)

---

### Test 3: RF Power Adjustment

1. From device detail page, find **RF Power Control** section
2. **Method A - Using Slider:**

   - Drag the power slider from 0-100%
   - ✅ Should see alert for each change
   - ✅ Power value should update in display

3. **Method B - Using Input Field:**

   - Type a new power value (e.g., 75%)
   - ✅ Should see alert with new power
   - ✅ Input field should show new value

4. **Test Edge Cases:**
   - Try power < 0 (should fail)
   - Try power > 100 (should fail)
   - Try 0-100 (should succeed)

---

### Test 4: Check Logs

1. Go to **Logs** page from main menu
2. **Verify columns:**

   - Device Name
   - Action (power_on, power_off, set_frequency, set_power)
   - Status (should all be "success" or "failure" depending on test)
   - Timestamp
   - Execution Time

3. **Filter by device:** Click on any device to see its logs
4. **Check each action from your tests above:**
   - ✅ Power on operations logged as "success"
   - ✅ Power off operations logged as "success"
   - ✅ Frequency changes logged as "success"
   - ✅ Power adjustments logged as "success"

---

## Expected Behavior Summary

| Action           | Before                     | After                           |
| ---------------- | -------------------------- | ------------------------------- |
| Power Toggle     | ❌ Error alert             | ✅ Success alert                |
| Frequency Change | ❌ Page resets after alert | ✅ Page stable, value persists  |
| Power Adjustment | ❌ Failed in logs          | ✅ Success in logs              |
| Multiple toggles | ❌ Inconsistent            | ✅ Consistent every time        |
| Alert messages   | ❌ Wrong command error     | ✅ Proper success/error message |

---

## Troubleshooting

### Issue: Still seeing "Unknown command" error

- **Solution:** Backend may not have restarted with new code
- Try: Close backend terminal, run `node server.js` again from `ModuTrack/backend` folder

### Issue: Frequency resets after alert

- **Solution:** Frontend may be using old code
- Try: Refresh browser (F5 or Ctrl+R)
- If persists: Check that frontend was restarted after code changes

### Issue: Logs show all as "failed"

- **Solution:** Backend not recognizing new power commands
- Try: Restart backend server with `node --no-warnings server.js`

### Issue: Alerts not appearing

- **Solution:** Check browser console for errors (F12 → Console tab)
- Check that Socket.IO connection shows in console

---

## Demo Devices Available

### 1. DVB-Modulator

- **Frequency Range:** 10.7 - 12.75 GHz
- **Max Power:** 2000 W
- **Modulation:** QPSK, 8PSK, 16APSK
- **Function:** Converts digital video to RF signals for satellite uplink

### 2. DVB-Demodulator

- **Frequency Range:** 10.95 - 12.75 GHz
- **Noise Temperature:** < 0.6 dB
- **Modulation:** QPSK, 8PSK, 16APSK
- **Function:** Receives and converts satellite RF signals back to digital

### 3. Radyne-Modem

- **Frequency Range:** 10.95 - 12.75 GHz
- **Modulation:** QPSK, 8PSK, 16APSK, 32APSK
- **Data Rate:** Up to 64 Mbps
- **Function:** Advanced satellite communication terminal with TDMA/SCPC modes

---

## Success Criteria

You'll know everything is fixed when:

1. ✅ Power button shows "✓ Success" alert (not error)
2. ✅ Button color changes and stays changed
3. ✅ Frequency can be changed without page reset
4. ✅ New frequency persists after dismissing alert
5. ✅ All logs show "success" status
6. ✅ Multiple operations work consistently

**Happy Testing! 🚀**

---

### Test 5: Chatbot (Log-based lookup)

1. From the app (after login), click the sidebar item **May I Help You** to open the Chatbot.
2. Try one of the quick questions or type a query, for example:
   - "What was the temp of modulator on Monday" → should return a temperature (real value from logs if available, otherwise a fallback example like "23 C").
   - "What was the temp of demodulator on Monday"
   - "What is the uptime of modulator"
3. The chatbot sends the query via Socket.IO to the backend. The backend will:
   - first look for an exact canned answer,
   - then try pattern matching (e.g., temp-of-device-on-day) and perform a log-based lookup for the requested day/device,
   - return the temperature found in log entries (searches `response.temperature`, `response.parameters.temperature`, `parameters.temperature`, or `temp`).
4. If a matching log entry is found for that device and day, the bot returns the actual logged temperature (e.g., "23 C"); otherwise, it returns a helpful fallback answer.
5. Verify the chatbot response appears in the chat history. If you want real historical values, ensure that logs contain temperature entries for the device and day (use the Logs page to inspect entries).
6. Dev helper: On the Chatbot page there is a dev-only "Seed sample log" control (visible only outside production). Use it to create sample log entries (device, date, temperature) and the UI will immediately query the chatbot so you can confirm the lookup.

Notes:

- The bot finds the most recent weekday match for the named day (e.g., "Monday" resolves to the most recent Monday). Time ranges are local dates (00:00 - 23:59 of that day).
- If you want timezone-specific lookups or broader ranges (last 7 days, hourly averages), I can extend the query logic.
