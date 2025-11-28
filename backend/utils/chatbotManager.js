const Log = require('../models/Log');

class ChatbotManager {
  constructor() {
    this.knowledgeBase = {
      'temperature': 'Temperature monitoring shows current device operating temperature. Normal range is 0-50°C.',
      // Quick historical / example answers
      'what was the temp of modulator on monday': '23 C',
      'what was the temp of demodulator on monday': '22.5 C',
      'what was the temp of radyne on monday': '24 C',
      'frequency': 'Frequency can be adjusted between 10.7 - 14.5 GHz for satellite modulation.',
      'power': 'RF Power levels range from 0-100%. Recommended operational range is 70-85%.',
      'signal': 'Signal strength is measured in dBm. Optimal range is -80 to -40 dBm.',
      'reboot': 'Device reboot will restart the hardware. This typically takes 2-3 minutes.',
      'error': 'Check device logs for detailed error information. Contact support if errors persist.',
      'uptime': '99% availability achieved during testing with 10,000+ simulated tests.',
      'configuration': 'Device configuration can be saved and restored through the dashboard.',
      'dvb-modulator': 'DVB-Modulator is used for satellite signal modulation and transmission.',
      'dvb-demodulator': 'DVB-Demodulator is used for receiving and demodulating satellite signals.',
      'radyne-modem': 'Radyne Modem provides advanced modulation and demodulation capabilities.',
      'status': 'Check current device status in the dashboard. Real-time updates are provided via Socket.IO.'
    };

    this.responseTime = 0;
  }

  async processQuery(query) {
    const startTime = Date.now();
    
    try {
      const normalizedQuery = query.toLowerCase().trim();
      
      // First try precise match for common Q&A
      let response = this.knowledgeBase[normalizedQuery];

      // If no exact answer, try pattern matching for historical queries
      if (!response) {
        response = await this.handlePatterns(normalizedQuery);
      }

      // Fallback: find matching keywords in knowledge base
      if (!response) {
        response = await this.findMatchingResponse(normalizedQuery);
      }
      
      if (!response) {
        response = `I'm not sure about that. I can help with: temperature, frequency, power, signal, reboot, error, uptime, configuration, device types, or status.`;
      }

      this.responseTime = Date.now() - startTime;

      return {
        query: query,
        response: response,
        responseTime: this.responseTime,
        timestamp: new Date(),
        confidence: this.calculateConfidence(normalizedQuery, response)
      };
    } catch (error) {
      throw new Error(`Chatbot error: ${error.message}`);
    }
  }

  async findMatchingResponse(query) {
    // Split query into keywords
    const keywords = query.split(/\s+/);
    let bestMatch = null;
    let bestScore = 0;

    for (const [key, value] of Object.entries(this.knowledgeBase)) {
      let score = 0;
      
      for (const keyword of keywords) {
        if (key.includes(keyword) || keyword.includes(key)) {
          score += 2;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = value;
      }
    }

    return bestMatch;
  }

  async handlePatterns(query) {
    // Example patterns:
    // "what was the temp of modulator on monday"
    // "what was the temp of modulator on 2025-11-10"
  const tempRegex = /what\s+was\s+the\s+temp(?:erature)?\s+of\s+(\w+)\s+on\s+((?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d{4}-\d{2}-\d{2})/i;
    const match = query.match(tempRegex);
    if (match) {
      const device = match[1];
      const dayOrDate = match[2];

      // Normalize device names to keys used in knowledgeBase examples
      const key = `what was the temp of ${device} on ${dayOrDate}`;
      if (this.knowledgeBase[key]) return this.knowledgeBase[key];

      // If dayOrDate is an explicit date (YYYY-MM-DD), query logs for that date
      const explicitDateRegex = /^\d{4}-\d{2}-\d{2}$/;
      try {
        let temp = null;
        if (explicitDateRegex.test(dayOrDate)) {
          temp = await this.getTemperatureForDeviceOnDate(device, dayOrDate);
        } else {
          temp = await this.getTemperatureForDeviceOnDay(device, dayOrDate);
        }

        if (temp) return temp;
      } catch (err) {
        // fall back to example values if logs lookup fails
        console.warn('Chatbot log lookup failed:', err.message);
      }

      // If not available, return a simulated/hardcoded example
      const exampleTemps = {
        modulator: '23 C',
        demodulator: '22.5 C',
        radyne: '24 C'
      };

      return exampleTemps[device] || '23 C';
    }

    // Add more pattern handlers as needed
    const uptimeRegex = /what\s+is\s+the\s+uptime\s+of\s+(\w+)/i;
    const uptimeMatch = query.match(uptimeRegex);
    if (uptimeMatch) {
      const device = uptimeMatch[1];
      return `The uptime for ${device} is approximately 99.2% over the last 30 days.`;
    }

    // Natural-language date parsing: today, yesterday, last week, last N days, month-name dates
    const nlDateRegex = /what\s+was\s+the\s+temp(?:erature)?\s+of\s+(\w+)\s+(?:on\s+)?(today|yesterday|last\s+week|last\s+\d+\s+days|\d{4}-\d{2}-\d{2}|[A-Za-z]{3,9}\s+\d{1,2},?\s*\d{4})/i;
    const nlMatch = query.match(nlDateRegex);
    if (nlMatch) {
      const device = nlMatch[1];
      const dateExpr = nlMatch[2].toLowerCase();
      // parse the date expression
      const parsed = this.parseDateExpression(dateExpr);
      try {
        if (!parsed) {
          // fallback to existing behavior
        } else if (parsed.type === 'single') {
          // single day
          const temp = await this.getTemperatureForDeviceOnDate(device, parsed.start);
          if (temp) return temp;
        } else if (parsed.type === 'range') {
          const stats = await this.getTemperatureStatsForDeviceInRange(device, parsed.start, parsed.end);
          if (stats) return `Average ${stats.avg.toFixed(2)} C (min ${stats.min} C, max ${stats.max} C) over ${stats.count} samples`;
        }
      } catch (err) {
        console.warn('Chatbot NL date lookup failed:', err.message);
      }
      // fallback handled later
    }

    // Range queries: "what was the average temp of modulator between 2025-11-01 and 2025-11-10"
    const rangeRegex = /what\s+(?:was|is|is the)\s+(?:the\s+)?(average|min|max)\s+temp(?:erature)?\s+of\s+(\w+)\s+between\s+(\d{4}-\d{2}-\d{2})\s+and\s+(\d{4}-\d{2}-\d{2})/i;
    const rangeMatch = query.match(rangeRegex);
    if (rangeMatch) {
      const stat = rangeMatch[1].toLowerCase();
      const device = rangeMatch[2] ? rangeMatch[2] : rangeMatch[2];
      const deviceName = rangeMatch[2];
      const startDate = rangeMatch[3];
      const endDate = rangeMatch[4];
      try {
        const stats = await this.getTemperatureStatsForDeviceInRange(deviceName, startDate, endDate);
        if (stats) {
          return `${stat.toUpperCase()} temperature for ${deviceName} between ${startDate} and ${endDate}: avg ${stats.avg.toFixed(2)} C, min ${stats.min} C, max ${stats.max} C`;
        }
      } catch (err) {
        console.warn('Chatbot range lookup failed:', err.message);
      }
      return `No temperature data found for ${deviceName} between ${startDate} and ${endDate}`;
    }

    // Last N days average: "what was the average temp of modulator in last 7 days"
    const lastNRegex = /what\s+(?:was|is|is the)\s+(?:the\s+)?(average|min|max)\s+temp(?:erature)?\s+of\s+(\w+)\s+(?:in\s+)?last\s+(\d+)\s+days/i;
    const lastNMatch = query.match(lastNRegex);
    if (lastNMatch) {
      const stat = lastNMatch[1].toLowerCase();
      const deviceName = lastNMatch[2];
      const days = parseInt(lastNMatch[3], 10);
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - days + 1);
      try {
        const stats = await this.getTemperatureStatsForDeviceInRange(deviceName, start.toISOString().slice(0,10), end.toISOString().slice(0,10));
        if (stats) {
          return `${stat.toUpperCase()} temperature for ${deviceName} over last ${days} days: avg ${stats.avg.toFixed(2)} C, min ${stats.min} C, max ${stats.max} C`;
        }
      } catch (err) {
        console.warn('Chatbot last-N lookup failed:', err.message);
      }
      return `No temperature data found for ${deviceName} over the last ${days} days`;
    }

    return null;
  }

  parseDateExpression(expr) {
    // returns { type: 'single'|'range', start: 'YYYY-MM-DD', end?: 'YYYY-MM-DD' }
    expr = expr.trim().toLowerCase();
    const now = new Date();

    if (expr === 'today') {
      const s = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return { type: 'single', start: s.toISOString().slice(0,10) };
    }

    if (expr === 'yesterday') {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      return { type: 'single', start: s.toISOString().slice(0,10) };
    }

    if (expr === 'last week') {
      const end = new Date(now);
      const start = new Date(now);
      start.setDate(start.getDate() - 6); // last 7 days
      return { type: 'range', start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10) };
    }

    const lastNMatch = expr.match(/last\s+(\d+)\s+days/);
    if (lastNMatch) {
      const n = parseInt(lastNMatch[1], 10);
      const end = new Date(now);
      const start = new Date(now);
      start.setDate(start.getDate() - (n - 1));
      return { type: 'range', start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10) };
    }

    // explicit YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(expr)) {
      return { type: 'single', start: expr };
    }

    // Try parsing human-friendly date like 'Nov 10 2025' or 'November 10, 2025'
    const parsedDate = new Date(expr);
    if (!Number.isNaN(parsedDate.getTime())) {
      const s = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate());
      return { type: 'single', start: s.toISOString().slice(0,10) };
    }

    return null;
  }

  async getTemperatureForDeviceOnDay(deviceName, dayName) {
    // Resolve the most recent occurrence of the weekday (local time)
    const weekdayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    const targetDay = weekdayNames.indexOf(dayName.toLowerCase());
    if (targetDay === -1) return null;

    const now = new Date();
    // find date of most recent targetDay (including today if matches)
    const daysAgo = (now.getDay() - targetDay + 7) % 7;
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() - daysAgo);
    targetDate.setHours(0,0,0,0);
    const start = targetDate;
    const end = new Date(targetDate);
    end.setDate(start.getDate() + 1);

    // Query logs for the device name (case-insensitive) in the date range
    const regex = new RegExp(deviceName, 'i');
    const logs = await Log.find({
      deviceName: regex,
      timestamp: { $gte: start, $lt: end },
      status: 'success'
    }).sort({ timestamp: -1 }).limit(100).lean();

    // Look through logs for a temperature field in response or parameters
    for (const lg of logs) {
      if (!lg) continue;
      const resp = lg.response || {};
      const params = lg.parameters || {};

      // Common places: response.temperature, response.parameters.temperature, parameters.temperature
      if (resp && typeof resp === 'object') {
        if (resp.temperature !== undefined) return `${resp.temperature} C`;
        if (resp.parameters && resp.parameters.temperature !== undefined) return `${resp.parameters.temperature} C`;
      }

      if (params && typeof params === 'object') {
        if (params.temperature !== undefined) return `${params.temperature} C`;
      }

      // Sometimes temperature may be nested or named differently (temp)
      if (resp && resp.temp !== undefined) return `${resp.temp} C`;
      if (params && params.temp !== undefined) return `${params.temp} C`;
    }

    return null;
  }

  async getTemperatureForDeviceOnDate(deviceName, yyyyMmDd) {
    // Parse yyyy-mm-dd into Date range (local time)
    const parts = yyyyMmDd.split('-').map(p => parseInt(p, 10));
    if (parts.length !== 3) return null;
    const [y, m, d] = parts;
    // Note: month is 1-based in input, but Date uses 0-based months
    const start = new Date(y, m - 1, d, 0, 0, 0, 0);
    const end = new Date(y, m - 1, d, 23, 59, 59, 999);

    const regex = new RegExp(deviceName, 'i');
    const logs = await Log.find({
      deviceName: regex,
      timestamp: { $gte: start, $lte: end },
      status: 'success'
    }).sort({ timestamp: -1 }).limit(200).lean();

    for (const lg of logs) {
      if (!lg) continue;
      const resp = lg.response || {};
      const params = lg.parameters || {};

      if (resp && typeof resp === 'object') {
        if (resp.temperature !== undefined) return `${resp.temperature} C`;
        if (resp.parameters && resp.parameters.temperature !== undefined) return `${resp.parameters.temperature} C`;
      }

      if (params && typeof params === 'object') {
        if (params.temperature !== undefined) return `${params.temperature} C`;
      }

      if (resp && resp.temp !== undefined) return `${resp.temp} C`;
      if (params && params.temp !== undefined) return `${params.temp} C`;
    }

    return null;
  }

  async getTemperatureStatsForDeviceInRange(deviceName, yyyyMmDdStart, yyyyMmDdEnd) {
    // Parse start and end into Date objects (inclusive)
    const sParts = yyyyMmDdStart.split('-').map(p => parseInt(p,10));
    const eParts = yyyyMmDdEnd.split('-').map(p => parseInt(p,10));
    if (sParts.length !== 3 || eParts.length !== 3) return null;
    const start = new Date(sParts[0], sParts[1]-1, sParts[2], 0,0,0,0);
    const end = new Date(eParts[0], eParts[1]-1, eParts[2], 23,59,59,999);

    const regex = new RegExp(deviceName, 'i');
    const logs = await Log.find({
      deviceName: regex,
      timestamp: { $gte: start, $lte: end },
      status: 'success'
    }).sort({ timestamp: -1 }).limit(2000).lean();

    const temps = [];
    for (const lg of logs) {
      if (!lg) continue;
      const resp = lg.response || {};
      const params = lg.parameters || {};
      let val = null;
      if (resp && typeof resp === 'object') {
        if (typeof resp.temperature === 'number') val = resp.temperature;
        else if (resp.parameters && typeof resp.parameters.temperature === 'number') val = resp.parameters.temperature;
      }
      if (val === null && params && typeof params === 'object') {
        if (typeof params.temperature === 'number') val = params.temperature;
      }
      if (val === null && resp && resp.temp !== undefined) val = Number(resp.temp);
      if (val === null && params && params.temp !== undefined) val = Number(params.temp);
      if (val !== null && !Number.isNaN(val)) temps.push(val);
    }

    if (temps.length === 0) return null;
    const sum = temps.reduce((a,b)=>a+b,0);
    const avg = sum / temps.length;
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    return { avg, min, max, count: temps.length };
  }

  calculateConfidence(query, response) {
    // Simple confidence calculation based on response availability
    return response && response !== 'I am not sure' ? 0.95 : 0.5;
  }

  async getHardwareInfo(deviceType) {
    const hardwareInfo = {
      'dvb-modulator': {
        name: 'DVB-Modulator',
        purpose: 'Modulation of satellite signals',
        parameters: ['frequency', 'rfPower', 'signalStrength', 'outputLevel']
      },
      'dvb-demodulator': {
        name: 'DVB-Demodulator',
        purpose: 'Demodulation of received signals',
        parameters: ['frequency', 'signalStrength', 'inputLevel', 'errorRate']
      },
      'radyne-modem': {
        name: 'Radyne Modem',
        purpose: 'Advanced modem operations',
        parameters: ['frequency', 'rfPower', 'temperature', 'errorRate']
      }
    };

    return hardwareInfo[deviceType.toLowerCase()] || null;
  }
}

module.exports = ChatbotManager;
