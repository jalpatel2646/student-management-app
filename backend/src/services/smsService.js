const env = require('../config/env');

/**
 * Format date for SMS messages (e.g., "Nov 25, 2026")
 */
function formatDate(date) {
  try {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return String(date);
  }
}

/**
 * Clean phone number to E.164-compatible format or standard digit format
 */
function sanitizePhoneNumber(phone) {
  if (!phone) return '';
  const cleaned = String(phone).replace(/[^\d+]/g, '');
  // Default to +91 prefix if 10-digit Indian phone without country code
  if (/^\d{10}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  return cleaned;
}

/**
 * Send SMS using Twilio REST API
 */
async function sendViaTwilio({ to, body }) {
  const accountSid = env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID;
  const authToken = env.TWILIO_AUTH_TOKEN || process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = env.TWILIO_PHONE_NUMBER || process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('Twilio credentials missing (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER)');
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

  const formData = new URLSearchParams();
  formData.append('To', to);
  formData.append('From', fromNumber);
  formData.append('Body', body);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Twilio error ${response.status}`);
  }

  return { messageId: data.sid, provider: 'twilio' };
}

/**
 * Send SMS using Fast2SMS API
 */
async function sendViaFast2SMS({ to, body }) {
  const apiKey = env.FAST2SMS_API_KEY || process.env.FAST2SMS_API_KEY;

  if (!apiKey) {
    throw new Error('Fast2SMS API key missing (FAST2SMS_API_KEY)');
  }

  // Fast2SMS expects 10-digit number without + or country code
  const rawNumber = to.replace(/^\+91/, '').replace(/[^\d]/g, '');

  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      route: 'q',
      message: body,
      language: 'english',
      flash: 0,
      numbers: rawNumber,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.return) {
    throw new Error(data.message || `Fast2SMS error ${response.status}`);
  }

  return { messageId: data.request_id || 'fast2sms-ok', provider: 'fast2sms' };
}

/**
 * Send SMS in mock / development mode
 */
async function sendViaMock({ to, body, studentName }) {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`\n================== [SMS ALERT DISPATCHED] ==================`);
  console.log(`⏱️ Time:      ${timestamp}`);
  console.log(`📱 Recipient: ${to} (Parent/Guardian of ${studentName})`);
  console.log(`💬 Message:   "${body}"`);
  console.log(`⚡ Mode:      MOCK (Development/Console logger)`);
  console.log(`============================================================\n`);
  return { messageId: `mock-${Date.now()}`, provider: 'mock' };
}

/**
 * Send a single SMS alert
 */
async function sendSms({ to, message, studentName }) {
  const targetNumber = sanitizePhoneNumber(to);
  if (!targetNumber) {
    console.warn(`[SMS Service] Skipping SMS for ${studentName}: No valid phone number provided.`);
    return { success: false, reason: 'Invalid phone number' };
  }

  const provider = (env.SMS_PROVIDER || process.env.SMS_PROVIDER || 'mock').toLowerCase();

  try {
    let result;
    if (provider === 'twilio') {
      result = await sendViaTwilio({ to: targetNumber, body: message });
    } else if (provider === 'fast2sms') {
      result = await sendViaFast2SMS({ to: targetNumber, body: message });
    } else {
      result = await sendViaMock({ to: targetNumber, body: message, studentName });
    }

    return {
      success: true,
      recipient: targetNumber,
      provider: result.provider,
      messageId: result.messageId,
    };
  } catch (error) {
    console.error(`[SMS Service Error] Failed to send SMS to ${targetNumber} for ${studentName}:`, error.message);
    return {
      success: false,
      recipient: targetNumber,
      error: error.message,
    };
  }
}

/**
 * Send bulk absence alerts for all absent students in an attendance session
 */
async function sendBulkAbsenceAlerts({ course, date, students = [] }) {
  if (!students || students.length === 0) {
    return { total: 0, sent: 0, failed: 0, results: [] };
  }

  const dateStr = formatDate(date);
  const tasks = students.map((student) => {
    const recipientPhone = student.parentPhone || student.phone;
    const body = `ALERT: Dear Parent, your ward ${student.name} (${student.enrollmentNumber || 'Student'}) was marked ABSENT for ${course} on ${dateStr}. Please contact the college if this is an error.`;

    return sendSms({
      to: recipientPhone,
      message: body,
      studentName: student.name,
    });
  });

  const outcomes = await Promise.allSettled(tasks);
  const results = outcomes.map((outcome) =>
    outcome.status === 'fulfilled'
      ? outcome.value
      : { success: false, error: outcome.reason?.message },
  );

  const sent = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return {
    total: students.length,
    sent,
    failed,
    results,
  };
}

module.exports = {
  sendSms,
  sendBulkAbsenceAlerts,
  sanitizePhoneNumber,
  formatDate,
};
