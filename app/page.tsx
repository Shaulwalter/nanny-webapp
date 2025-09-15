'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, DollarSign, FileText, Lock, Unlock, Edit3, BarChart3, CheckCircle, Circle, Printer } from 'lucide-react';

const NannyTracker = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));
  const [dailyRecords, setDailyRecords] = useState<Record<string, any>>({});
  const [paymentTracking, setPaymentTracking] = useState<Record<string, any>>({});
  const [monthStatus, setMonthStatus] = useState<Record<string, any>>({});
  const [currentView, setCurrentView] = useState('monthly');
  const [managementPeriod, setManagementPeriod] = useState({ from: '2025-09', to: new Date().toISOString().slice(0, 7) });

  const theme = {
    colors: {
      dark: '#000000',
      medium: '#666666', 
      brown: '#333333',
      light: '#f5f5f5',
      dayOff: '#cccccc',
      notWorking: '#e5e5e5',
      worked: '#f0f0f0',
      holiday: '#e8e8e8',
      accent: '#000000',
      background: '#ffffff',
      cardBg: '#ffffff',
      border: '#cccccc',
      text: '#000000',
      textSecondary: '#666666',
      success: '#000000',
      warning: '#666666',
      error: '#333333'
    }
  };

  const FIXED_SALARY = {
    bank: 8316,
    cash: 2700,
    travel: 267
  };

  const getJewishHolidays = (year: number) => {
    const holidays: Record<number, string[]> = {
      2024: [
        '2024-09-16', '2024-09-17',
        '2024-09-25',
        '2024-09-30', '2024-10-01', '2024-10-02', '2024-10-03', '2024-10-04', '2024-10-05', '2024-10-06', '2024-10-07'
      ],
      2025: [
        '2025-09-23', '2025-09-24',
        '2025-10-02',
        '2025-10-07', '2025-10-08', '2025-10-09', '2025-10-10', '2025-10-11', '2025-10-12', '2025-10-13', '2025-10-14'
      ],
      2026: [
        '2026-09-12', '2026-09-13',
        '2026-09-21',
        '2026-09-26', '2026-09-27', '2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02', '2026-10-03'
      ]
    };
    return holidays[year] || [];
  };

  const isJewishHoliday = (dateString: string) => {
    const year = parseInt(dateString.split('-')[0]);
    const holidays = getJewishHolidays(year);
    return holidays.includes(dateString);
  };

  const getMinMonth = () => '2025-09';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRecords = localStorage.getItem('nannyDailyRecords');
      const savedPayments = localStorage.getItem('nannyPaymentTracking');
      const savedMonthStatus = localStorage.getItem('nannyMonthStatus');
      
      if (savedRecords) setDailyRecords(JSON.parse(savedRecords));
      if (savedPayments) setPaymentTracking(JSON.parse(savedPayments));
      if (savedMonthStatus) setMonthStatus(JSON.parse(savedMonthStatus));
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nannyDailyRecords', JSON.stringify(dailyRecords));
    }
  }, [dailyRecords]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nannyPaymentTracking', JSON.stringify(paymentTracking));
    }
  }, [paymentTracking]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nannyMonthStatus', JSON.stringify(monthStatus));
    }
  }, [monthStatus]);

  useEffect(() => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const updates: Record<string, any> = {};
    let hasUpdates = false;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = currentMonth + '-' + day.toString().padStart(2, '0');
      const dayOfWeek = getDayOfWeek(dateString);
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
      
      if (isWeekend && !dailyRecords[dateString]) {
        updates[dateString] = { notWorkingDay: true };
        hasUpdates = true;
      }
    }

    if (hasUpdates) {
      setDailyRecords(prev => ({ ...prev, ...updates }));
    }
  }, [currentMonth, dailyRecords]);

  const getDaysInMonth = (yearMonth: string) => {
    const [year, month] = yearMonth.split('-').map(Number);
    return new Date(year, month, 0).getDate();
  };

  const getDateString = (day: number) => {
    return currentMonth + '-' + day.toString().padStart(2, '0');
  };

  const getDayOfWeek = (dateString: string) => {
    const date = new Date(dateString + 'T12:00:00');
    return date.getDay();
  };

  const getDayName = (dateString: string) => {
    const date = new Date(dateString + 'T12:00:00');
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return dayNames[date.getDay()];
  };

  const isScheduledWorkDay = (dateString: string) => {
    const dayOfWeek = getDayOfWeek(dateString);
    return dayOfWeek >= 1 && dayOfWeek <= 4;
  };

  const calculateHoursWorked = (startTime: string, endTime: string) => {
    if (!startTime || !endTime) return 0;
    
    const start = new Date('2000-01-01T' + startTime);
    const end = new Date('2000-01-01T' + endTime);
    
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }
    
    const diffMs = end.getTime() - start.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    
    return Math.round(diffHours * 100) / 100;
  };

  const calculateExtraHours = (hoursWorked: number, dateString: string) => {
    if (!hoursWorked || hoursWorked <= 0) return { hours: 0, rate: 0, amount: 0 };
    
    const standardHours = isScheduledWorkDay(dateString) ? 9 : 0;
    const extraHours = hoursWorked - standardHours;
    
    const isWeekdayWork = isScheduledWorkDay(dateString);
    let rate = isWeekdayWork ? 70 : 100;
    
    return {
      hours: Math.round(extraHours * 100) / 100,
      rate,
      amount: Math.round(extraHours * rate)
    };
  };

  const updateDailyRecord = (dateString: string, field: string, value: any) => {
    if (monthStatus[currentMonth]?.finalized) return;
    
    setDailyRecords(prev => ({
      ...prev,
      [dateString]: {
        ...prev[dateString],
        [field]: value
      }
    }));
  };

  const handleDayStatusChange = (dateString: string, status: string) => {
    if (monthStatus[currentMonth]?.finalized) return;
    
    const baseRecord = {
      worked: false,
      dayOff: false,
      notWorkingDay: false,
      jewishHoliday: false,
      startTime: '',
      endTime: '',
      babysatRafaAlma: false
    };

    switch (status) {
      case 'worked':
        setDailyRecords(prev => ({
          ...prev,
          [dateString]: {
            ...baseRecord,
            worked: true,
            startTime: '08:30',
            endTime: '17:30'
          }
        }));
        break;
      case 'dayOff':
        setDailyRecords(prev => ({
          ...prev,
          [dateString]: {
            ...baseRecord,
            dayOff: true
          }
        }));
        break;
      case 'notWorkingDay':
        setDailyRecords(prev => ({
          ...prev,
          [dateString]: {
            ...baseRecord,
            notWorkingDay: true
          }
        }));
        break;
      case 'jewishHoliday':
        setDailyRecords(prev => ({
          ...prev,
          [dateString]: {
            ...baseRecord,
            jewishHoliday: true
          }
        }));
        break;
    }
  };

  const getDayStatus = (record: any) => {
    if (!record) return null;
    if (record.worked) return 'worked';
    if (record.dayOff) return 'dayOff';
    if (record.notWorkingDay) return 'notWorkingDay';
    if (record.jewishHoliday) return 'jewishHoliday';
    return null;
  };

  const getFinalizationStatus = (monthKey = currentMonth) => {
    const payment = paymentTracking[monthKey] || {};
    const status = monthStatus[monthKey] || {};
    
    return {
      salaryFinalized: payment.salaryPaid || false,
      bituachFinalized: payment.bituachLeumiPaid || false,
      pensionFinalized: payment.pensionPaid || false,
      monthFinalized: status.finalized || false,
      canFinalize: (payment.salaryPaid && payment.bituachLeumiPaid && payment.pensionPaid) || false
    };
  };

  const finalizeMonth = () => {
    const finStatus = getFinalizationStatus();
    if (!finStatus.canFinalize) return;
    
    setMonthStatus(prev => ({
      ...prev,
      [currentMonth]: {
        ...prev[currentMonth],
        finalized: true,
        finalizedAt: new Date().toISOString()
      }
    }));
  };

  const unfinalizeMonth = () => {
    setMonthStatus(prev => ({
      ...prev,
      [currentMonth]: {
        ...prev[currentMonth],
        finalized: false,
        finalizedAt: null
      }
    }));
  };

  const generateMonthlyReport = (targetMonth = currentMonth) => {
    const monthYear = new Date(targetMonth + '-01').toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
    
    let totalExtraHours = 0;
    let totalExtraAmount = 0;
    let weekdayExtraHours = 0;
    let weekendExtraHours = 0;
    let weekdayExtraAmount = 0;
    let weekendExtraAmount = 0;
    let babysittingDays = 0;
    let babysittingAmount = 0;
    let babysittingHours = 0;
    let scheduledWorkDays = 0;
    let workedScheduledDays = 0;
    let daysOff = 0;
    let contractualDaysOff = 0;
    let totalHoursWorked = 0;
    let totalScheduledHours = 0;
    
    const daysInMonth = getDaysInMonth(targetMonth);
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = targetMonth + '-' + day.toString().padStart(2, '0');
      const record = dailyRecords[dateString];
      const isScheduled = isScheduledWorkDay(dateString);
      
      if (isScheduled) {
        scheduledWorkDays++;
        totalScheduledHours += 9;
        
        if (record && record.worked) {
          workedScheduledDays++;
          
          if (record.startTime && record.endTime) {
            const hoursWorked = calculateHoursWorked(record.startTime, record.endTime);
            totalHoursWorked += hoursWorked;
            
            if (record.babysatRafaAlma) {
              babysittingHours += hoursWorked;
            }
          }
        } else if (record && record.jewishHoliday) {
          contractualDaysOff++;
        } else {
          daysOff++;
        }
      }
      
      if (record && record.worked) {
        if (record.babysatRafaAlma) {
          babysittingDays++;
          babysittingAmount += 100;
        }
        
        if (record.startTime && record.endTime) {
          const hoursWorked = calculateHoursWorked(record.startTime, record.endTime);
          const extraCalc = calculateExtraHours(hoursWorked, dateString);
          
          if (extraCalc.hours !== 0) {
            totalExtraHours += extraCalc.hours;
            totalExtraAmount += extraCalc.amount;
            
            if (isScheduledWorkDay(dateString)) {
              weekdayExtraHours += extraCalc.hours;
              weekdayExtraAmount += extraCalc.amount;
            } else {
              weekendExtraHours += extraCalc.hours;
              weekendExtraAmount += extraCalc.amount;
            }
          }
        }
      }
    }
    
    return {
      monthYear,
      scheduledWorkDays,
      workedScheduledDays,
      daysOff,
      contractualDaysOff,
      totalHoursWorked,
      totalScheduledHours,
      fixedTotal: FIXED_SALARY.bank + FIXED_SALARY.cash + FIXED_SALARY.travel,
      extraHours: totalExtraHours,
      extraAmount: totalExtraAmount,
      weekdayExtraHours,
      weekendExtraHours,
      weekdayExtraAmount,
      weekendExtraAmount,
      babysittingDays,
      babysittingAmount,
      babysittingHours,
      totalCash: FIXED_SALARY.cash + FIXED_SALARY.travel + Math.max(0, totalExtraAmount) + babysittingAmount,
      totalBank: FIXED_SALARY.bank,
      grandTotal: FIXED_SALARY.bank + FIXED_SALARY.cash + FIXED_SALARY.travel + Math.max(0, totalExtraAmount) + babysittingAmount
    };
  };

  const updatePaymentTracking = (field: string, value: any) => {
    if (monthStatus[currentMonth]?.finalized) return;
    
    setPaymentTracking(prev => ({
      ...prev,
      [currentMonth]: {
        ...prev[currentMonth],
        [field]: value
      }
    }));
  };

  const getMonthsBetween = (startMonth: string, endMonth: string) => {
    const months = [];
    let current = new Date(startMonth + '-01');
    const end = new Date(endMonth + '-01');
    
    while (current <= end) {
      months.push(current.toISOString().slice(0, 7));
      current.setMonth(current.getMonth() + 1);
    }
    
    return months;
  };

  const generateManagementSummary = () => {
    const months = getMonthsBetween(managementPeriod.from, managementPeriod.to);
    const summaryData = months.map(month => {
      const report = generateMonthlyReport(month);
      const status = monthStatus[month] || {};
      const payment = paymentTracking[month] || {};
      const finStatus = getFinalizationStatus(month);
      
      return {
        month,
        monthYear: report.monthYear,
        finalized: status.finalized || false,
        grandTotal: report.grandTotal,
        daysWorked: report.workedScheduledDays,
        daysOff: report.daysOff,
        contractualDaysOff: report.contractualDaysOff,
        salaryAmount: payment.salaryAmount || 0,
        bituachLeumiAmount: payment.bituachLeumiAmount || 0,
        pensionAmount: payment.pensionAmount || 0,
        canFinalize: finStatus.canFinalize
      };
    });

    const totals = summaryData.reduce((acc, curr) => ({
      grandTotal: acc.grandTotal + curr.grandTotal,
      daysWorked: acc.daysWorked + curr.daysWorked,
      daysOff: acc.daysOff + curr.daysOff,
      contractualDaysOff: acc.contractualDaysOff + curr.contractualDaysOff,
      salaryAmount: acc.salaryAmount + (parseFloat(curr.salaryAmount.toString()) || 0),
      bituachLeumiAmount: acc.bituachLeumiAmount + (parseFloat(curr.bituachLeumiAmount.toString()) || 0),
      pensionAmount: acc.pensionAmount + (parseFloat(curr.pensionAmount.toString()) || 0)
    }), { grandTotal: 0, daysWorked: 0, daysOff: 0, contractualDaysOff: 0, salaryAmount: 0, bituachLeumiAmount: 0, pensionAmount: 0 });

    return { summaryData, totals };
  };

  const printMonthlyReport = () => {
    const report = generateMonthlyReport();
    const printContent = \`
      <!DOCTYPE html>
      <html>
      <head>
        <title>\${report.monthYear} Nanny Payment Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; color: #000; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #000; padding-bottom: 15px; }
          .title { font-size: 24px; font-weight: bold; margin: 0 0 8px 0; }
          .subtitle { font-size: 14px; color: #666; margin: 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 16px; font-weight: bold; margin-bottom: 12px; border-left: 4px solid #000; padding-left: 10px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
          .item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ccc; }
          .totals { background: #f5f5f5; padding: 20px; border: 2px solid #000; margin: 20px 0; }
          .total-item { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
          .grand-total { border-top: 2px solid #000; margin-top: 12px; padding-top: 12px; font-size: 18px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">\${report.monthYear} Nanny Payment Report</h1>
          <p class="subtitle">Walter Nanny Tracker • Generated \${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <h2 class="section-title">Monthly Overview</h2>
          <div class="grid">
            <div>
              <div class="item"><span>Hours Worked vs Scheduled:</span><span>\${report.totalHoursWorked}h / \${report.totalScheduledHours}h</span></div>
              <div class="item"><span>Extra Hours (Weekdays @ 70₪):</span><span>\${report.weekdayExtraHours}h = \${report.weekdayExtraAmount}₪</span></div>
              <div class="item"><span>Extra Hours (Weekends @ 100₪):</span><span>\${report.weekendExtraHours}h = \${report.weekendExtraAmount}₪</span></div>
              <div class="item"><span>Days with Rafa & Alma:</span><span>\${report.babysittingDays} days (\${report.babysittingHours}h) = \${report.babysittingAmount}₪</span></div>
              <div class="item"><span>Fixed Salary (Cash):</span><span>\${FIXED_SALARY.cash.toLocaleString()}₪</span></div>
              <div class="item"><span>Travel Allowance (Cash):</span><span>\${FIXED_SALARY.travel}₪</span></div>
            </div>
            <div>
              <div class="item"><span>Days Worked:</span><span>\${report.workedScheduledDays}/\${report.scheduledWorkDays}</span></div>
              <div class="item"><span>Days Off:</span><span>\${report.daysOff}</span></div>
              <div class="item"><span>Holiday Days:</span><span>\${report.contractualDaysOff}</span></div>
              <div class="item"><span>Fixed Salary (Bank):</span><span>\${FIXED_SALARY.bank.toLocaleString()}₪</span></div>
            </div>
          </div>
        </div>

        <div class="totals">
          <div class="total-item"><strong>BANK TRANSFER: \${report.totalBank.toLocaleString()}₪</strong></div>
          <div class="total-item"><strong>CASH PAYMENT: \${report.totalCash.toLocaleString()}₪</strong></div>
          <div class="total-item grand-total"><strong>GRAND TOTAL: \${report.grandTotal.toLocaleString()}₪</strong></div>
        </div>
      </body>
      </html>
    \`;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const report = generateMonthlyReport();
  const currentPaymentRecord = paymentTracking[currentMonth] || {};
  const currentMonthStatus = monthStatus[currentMonth] || {};
  const finalizationStatus = getFinalizationStatus();
  const daysInMonth = getDaysInMonth(currentMonth);
  const isFinalized = currentMonthStatus.finalized;

  const FinalizationProgress = () => {
    const steps = [
      { key: 'salaryFinalized', label: 'Salary', completed: finalizationStatus.salaryFinalized },
      { key: 'bituachFinalized', label: 'Bituach Leumi', completed: finalizationStatus.bituachFinalized },
      { key: 'pensionFinalized', label: 'Pension', completed: finalizationStatus.pensionFinalized }
    ];

    return (
      <div className="p-6 rounded-xl border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
        <h4 className="text-lg font-bold mb-4" style={{ color: theme.colors.text }}>
          Finalization Progress
        </h4>
        <div className="space-y-3">
          {steps.map((step) => (
            <div key={step.key} className="flex items-center gap-3">
              {step.completed ? (
                <CheckCircle size={20} style={{ color: theme.colors.success }} />
              ) : (
                <Circle size={20} style={{ color: theme.colors.textSecondary }} />
              )}
              <span 
                className="font-medium"
                style={{ color: step.completed ? theme.colors.success : theme.colors.textSecondary }}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
        {finalizationStatus.canFinalize && !isFinalized && (
          <p className="text-sm mt-4 font-medium" style={{ color: theme.colors.success }}>
            ✓ Ready to finalize month!
          </p>
        )}
        {!finalizationStatus.canFinalize && (
          <p className="text-sm mt-4" style={{ color: theme.colors.textSecondary }}>
            Complete all payments to finalize
          </p>
        )}
      </div>
    );
  };

  if (currentView === 'management') {
    const { summaryData, totals } = generateManagementSummary();
    
    return (
      <div className="min-h-screen p-4" style={{ backgroundColor: theme.colors.background }}>
        <div className="max-w-full mx-auto">
          <div className="rounded-xl shadow-xl p-6 mb-6 border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
            
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2" style={{ color: theme.colors.text }}>Management Dashboard</h1>
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <div className="flex items-center gap-3 text-sm">
                  <input
                    type="month"
                    value={managementPeriod.from}
                    onChange={(e) => setManagementPeriod(prev => ({ ...prev, from: e.target.value }))}
                    min={getMinMonth()}
                    className="px-3 py-2 border rounded-lg"
                    style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
                  />
                  <span style={{ color: theme.colors.textSecondary }}>to</span>
                  <input
                    type="month"
                    value={managementPeriod.to}
                    onChange={(e) => setManagementPeriod(prev => ({ ...prev, to: e.target.value }))}
                    min={managementPeriod.from}
                    className="px-3 py-2 border rounded-lg"
                    style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
                  />
                </div>
                <button
                  onClick={() => setCurrentView('monthly')}
                  className="px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity border-2"
                  style={{ backgroundColor: theme.colors.accent, color: theme.colors.background, borderColor: theme.colors.accent }}
                >
                  Monthly View
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border-2" style={{ borderColor: theme.colors.border }}>
              <table className="w-full border-collapse">
                <thead>
                  <tr style={{ backgroundColor: theme.colors.light }}>
                    <th className="border p-3 text-left font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Month</th>
                    <th className="border p-3 text-center font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Status</th>
                    <th className="border p-3 text-center font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Days</th>
                    <th className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Nanny Total</th>
                    <th className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Salary</th>
                    <th className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Bituach</th>
                    <th className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Pension</th>
                    <th className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Row Total</th>
                    <th className="border p-3 text-center font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summaryData.map((data, index) => {
                    const rowTotal = (parseFloat(data.salaryAmount.toString()) || 0) + (parseFloat(data.bituachLeumiAmount.toString()) || 0) + (parseFloat(data.pensionAmount.toString()) || 0);
                    return (
                      <tr key={data.month} style={{ backgroundColor: index % 2 === 0 ? theme.colors.cardBg : theme.colors.light }}>
                        <td className="border p-3 font-semibold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {data.monthYear}
                        </td>
                        <td className="border p-3 text-center" style={{ borderColor: theme.colors.border }}>
                          <span className={\`px-3 py-1 rounded-full text-xs font-bold \${
                            data.finalized 
                              ? 'bg-black text-white' 
                              : data.canFinalize 
                              ? 'bg-gray-600 text-white'
                              : 'bg-gray-300 text-black'
                          }\`}>
                            {data.finalized ? '✓ Final' : data.canFinalize ? '○ Ready' : '⏳ Pending'}
                          </span>
                        </td>
                        <td className="border p-3 text-center text-xs" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          <div>W: {data.daysWorked}</div>
                          <div>O: {data.daysOff}</div>
                          <div>H: {data.contractualDaysOff}</div>
                        </td>
                        <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {data.grandTotal.toLocaleString()}₪
                        </td>
                        <td className="border p-3 text-right" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {data.salaryAmount ? \`\${parseFloat(data.salaryAmount.toString()).toLocaleString()}₪\` : '-'}
                        </td>
                        <td className="border p-3 text-right" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {data.bituachLeumiAmount ? \`\${parseFloat(data.bituachLeumiAmount.toString()).toLocaleString()}₪\` : '-'}
                        </td>
                        <td className="border p-3 text-right" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {data.pensionAmount ? \`\${parseFloat(data.pensionAmount.toString()).toLocaleString()}₪\` : '-'}
                        </td>
                        <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border, color: theme.colors.text }}>
                          {rowTotal > 0 ? \`\${rowTotal.toLocaleString()}₪\` : '-'}
                        </td>
                        <td className="border p-3 text-center" style={{ borderColor: theme.colors.border }}>
                          <button
                            onClick={() => {
                              setCurrentMonth(data.month);
                              setCurrentView('monthly');
                            }}
                            className="px-3 py-1 rounded-lg font-semibold text-xs border"
                            style={{ backgroundColor: theme.colors.accent, color: theme.colors.background, borderColor: theme.colors.accent }}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ backgroundColor: theme.colors.dark, color: theme.colors.background }}>
                    <td className="border p-3 font-bold" style={{ borderColor: theme.colors.border }}>TOTALS</td>
                    <td className="border p-3" style={{ borderColor: theme.colors.border }}></td>
                    <td className="border p-3 text-center text-xs" style={{ borderColor: theme.colors.border }}>
                      <div>W: {totals.daysWorked}</div>
                      <div>O: {totals.daysOff}</div>
                      <div>H: {totals.contractualDaysOff}</div>
                    </td>
                    <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border }}>{totals.grandTotal.toLocaleString()}₪</td>
                    <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border }}>{totals.salaryAmount.toLocaleString()}₪</td>
                    <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border }}>{totals.bituachLeumiAmount.toLocaleString()}₪</td>
                    <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border }}>{totals.pensionAmount.toLocaleString()}₪</td>
                    <td className="border p-3 text-right font-bold" style={{ borderColor: theme.colors.border }}>{(totals.salaryAmount + totals.bituachLeumiAmount + totals.pensionAmount).toLocaleString()}₪</td>
                    <td className="border p-3" style={{ borderColor: theme.colors.border }}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: theme.colors.background }}>
      <div className="max-w-7xl mx-auto">
        <div className="rounded-xl shadow-xl p-6 mb-6 border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
          
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: theme.colors.text }}>Walter Nanny Tracker</h1>
            <p className="text-lg mb-4" style={{ color: theme.colors.textSecondary }}>{report.monthYear}</p>
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="month"
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                min={getMinMonth()}
                className="px-4 py-2 border rounded-lg"
                style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
              />
              <button
                onClick={printMonthlyReport}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold border-2"
                style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.text, borderColor: theme.colors.border }}
              >
                <Printer size={16} />
                Print Report
              </button>
              <button
                onClick={() => setCurrentView('management')}
                className="px-6 py-2 rounded-lg font-semibold border-2"
                style={{ backgroundColor: theme.colors.accent, color: theme.colors.background, borderColor: theme.colors.accent }}
              >
                Management
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <FinalizationProgress />
            {isFinalized && (
              <div className="p-6 rounded-xl text-center font-bold border-2" style={{ 
                backgroundColor: theme.colors.success, 
                color: theme.colors.background,
                borderColor: theme.colors.success
              }}>
                ✓ Month Finalized
              </div>
            )}
          </div>

          {/* MONTHLY OVERVIEW WITH PAYMENT TOTALS */}
          <div className="mb-8 p-6 rounded-xl border-2" style={{ backgroundColor: theme.colors.light, borderColor: theme.colors.border }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: theme.colors.text }}>Monthly Overview</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Hours Worked vs Scheduled:</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.totalHoursWorked}h / {report.totalScheduledHours}h</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Extra Hours (Weekdays @ 70₪):</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.weekdayExtraHours}h = {report.weekdayExtraAmount}₪</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Extra Hours (Weekends @ 100₪):</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.weekendExtraHours}h = {report.weekendExtraAmount}₪</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Days with Rafa & Alma:</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.babysittingDays} days ({report.babysittingHours}h) = {report.babysittingAmount}₪</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Fixed Salary (Cash):</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{FIXED_SALARY.cash.toLocaleString()}₪</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Travel Allowance (Cash):</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{FIXED_SALARY.travel}₪</span>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Days Worked:</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.workedScheduledDays}/{report.scheduledWorkDays}</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Days Off:</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.daysOff}</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Holiday Days:</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{report.contractualDaysOff}</span>
                </div>
                <div className="flex justify-between py-2 border-b" style={{ borderColor: theme.colors.border }}>
                  <span style={{ color: theme.colors.text }}>Fixed Salary (Bank):</span>
                  <span className="font-bold" style={{ color: theme.colors.text }}>{FIXED_SALARY.bank.toLocaleString()}₪</span>
                </div>
                
                {/* PAYMENT TOTALS UNDER HOLIDAY DAYS */}
                <div className="mt-6 pt-4 space-y-3 border-t-2" style={{ borderColor: theme.colors.border }}>
                  <div className="flex justify-between py-3 px-4 rounded-lg font-bold text-lg border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
                    <span style={{ color: theme.colors.text }}>BANK TRANSFER:</span>
                    <span style={{ color: theme.colors.text }}>{report.totalBank.toLocaleString()}₪</span>
                  </div>
                  
                  <div className="flex justify-between py-3 px-4 rounded-lg font-bold text-lg border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
                    <span style={{ color: theme.colors.text }}>CASH PAYMENT:</span>
                    <span style={{ color: theme.colors.text }}>{report.totalCash.toLocaleString()}₪</span>
                  </div>
                  
                  <div className="flex justify-between py-4 px-4 rounded-lg font-bold text-xl border-2" style={{ backgroundColor: theme.colors.dark, borderColor: theme.colors.dark }}>
                    <span style={{ color: theme.colors.background }}>GRAND TOTAL:</span>
                    <span style={{ color: theme.colors.background }}>{report.grandTotal.toLocaleString()}₪</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Grid */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-6" style={{ color: theme.colors.text }}>Daily Tracking</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const dateString = getDateString(day);
                const record = dailyRecords[dateString] || {};
                const dayName = getDayName(dateString);
                const isScheduled = isScheduledWorkDay(dateString);
                const isHoliday = isJewishHoliday(dateString);
                const dayStatus = getDayStatus(record);
                
                const hoursWorked = record.startTime && record.endTime 
                  ? calculateHoursWorked(record.startTime, record.endTime)
                  : 0;
                
                const extraCalc = calculateExtraHours(hoursWorked, dateString);

                let backgroundColor = theme.colors.cardBg;
                let borderColor = theme.colors.border;
                let textColor = theme.colors.text;
                let statusIcon = '';
                
                if (dayStatus === 'worked') {
                  backgroundColor = theme.colors.worked;
                  borderColor = theme.colors.dark;
                  statusIcon = '✓';
                } else if (dayStatus === 'jewishHoliday') {
                  backgroundColor = theme.colors.holiday;
                  borderColor = theme.colors.medium;
                  statusIcon = '🕯️';
                } else if (dayStatus === 'dayOff') {
                  backgroundColor = theme.colors.dayOff;
                  borderColor = theme.colors.medium;
                  statusIcon = '❌';
                } else if (dayStatus === 'notWorkingDay') {
                  backgroundColor = theme.colors.notWorking;
                  borderColor = theme.colors.medium;
                  statusIcon = '⭕';
                } else if (isScheduled) {
                  backgroundColor = theme.colors.light;
                }

                return (
                  <div 
                    key={day} 
                    className="p-4 border-2 rounded-xl relative"
                    style={{ backgroundColor, borderColor, minHeight: '160px' }}
                  >
                    
                    {statusIcon && (
                      <div className="absolute -top-2 -right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center border" style={{ borderColor: theme.colors.border }}>
                        <span className="text-sm">{statusIcon}</span>
                      </div>
                    )}
                    
                    <div className="text-center mb-3">
                      <div className="text-xl font-bold" style={{ color: textColor }}>{day}</div>
                      <div className="text-xs font-semibold" style={{ color: textColor }}>{dayName}</div>
                    </div>

                    <div className="space-y-1 mb-3">
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="radio"
                          name={\`status-\${day}\`}
                          checked={dayStatus === 'worked'}
                          onChange={() => handleDayStatusChange(dateString, 'worked')}
                          disabled={isFinalized}
                          className="w-3 h-3"
                        />
                        <span className="font-semibold" style={{ color: textColor }}>Yes</span>
                      </label>
                      
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="radio"
                          name={\`status-\${day}\`}
                          checked={dayStatus === 'notWorkingDay'}
                          onChange={() => handleDayStatusChange(dateString, 'notWorkingDay')}
                          disabled={isFinalized}
                          className="w-3 h-3"
                        />
                        <span className="font-semibold" style={{ color: textColor }}>Not working</span>
                      </label>
                      
                      {isScheduled && (
                        <label className="flex items-center gap-2 cursor-pointer text-xs">
                          <input
                            type="radio"
                            name={\`status-\${day}\`}
                            checked={dayStatus === 'dayOff'}
                            onChange={() => handleDayStatusChange(dateString, 'dayOff')}
                            disabled={isFinalized}
                            className="w-3 h-3"
                          />
                          <span className="font-semibold" style={{ color: textColor }}>Day Off</span>
                        </label>
                      )}
                      
                      {isHoliday && isScheduled && (
                        <label className="flex items-center gap-2 cursor-pointer text-xs">
                          <input
                            type="radio"
                            name={\`status-\${day}\`}
                            checked={dayStatus === 'jewishHoliday'}
                            onChange={() => handleDayStatusChange(dateString, 'jewishHoliday')}
                            disabled={isFinalized}
                            className="w-3 h-3"
                          />
                          <span className="font-semibold" style={{ color: textColor }}>Holiday</span>
                        </label>
                      )}
                    </div>
                    
                    {record.worked && (
                      <>
                        <div className="space-y-1 mb-2">
                          <input
                            type="time"
                            value={record.startTime || '08:30'}
                            onChange={(e) => updateDailyRecord(dateString, 'startTime', e.target.value)}
                            disabled={isFinalized}
                            className="w-full px-2 py-1 border rounded text-xs"
                            style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
                          />
                          <input
                            type="time"
                            value={record.endTime || '17:30'}
                            onChange={(e) => updateDailyRecord(dateString, 'endTime', e.target.value)}
                            disabled={isFinalized}
                            className="w-full px-2 py-1 border rounded text-xs"
                            style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
                          />
                        </div>

                        <div className="text-center mb-2 p-2 rounded font-bold text-sm border" style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.text, borderColor: theme.colors.border }}>
                          {hoursWorked}h worked
                          {extraCalc.hours !== 0 && (
                            <div className="text-xs">({extraCalc.hours > 0 ? '+' : ''}{extraCalc.hours}h)</div>
                          )}
                        </div>
                        
                        <label className="flex items-center gap-2 mb-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={record.babysatRafaAlma || false}
                            onChange={(e) => updateDailyRecord(dateString, 'babysatRafaAlma', e.target.checked)}
                            disabled={isFinalized}
                            className="w-4 h-4"
                          />
                          <span className="text-xs font-semibold" style={{ color: textColor }}>R&A</span>
                        </label>

                        <div className="space-y-1">
                          {extraCalc.amount !== 0 && (
                            <div className="text-xs font-bold text-center py-1 px-2 rounded border" style={{ backgroundColor: theme.colors.light, color: theme.colors.text, borderColor: theme.colors.border }}>
                              {extraCalc.amount > 0 ? '+' : ''}{extraCalc.amount}₪
                            </div>
                          )}
                          
                          {record.babysatRafaAlma && (
                            <div className="text-xs font-bold text-center py-1 px-2 rounded" style={{ backgroundColor: theme.colors.dark, color: theme.colors.background }}>
                              +100₪
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Tracking */}
          <div className="mb-8 p-6 rounded-xl border-2" style={{ backgroundColor: theme.colors.light, borderColor: theme.colors.border }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: theme.colors.text }}>Payment Tracking</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {[
                { key: 'salary', label: 'Salary Payment', paidKey: 'salaryPaid', amountKey: 'salaryAmount' },
                { key: 'bituach', label: 'Bituach Leumi', paidKey: 'bituachLeumiPaid', amountKey: 'bituachLeumiAmount' },
                { key: 'pension', label: 'Pension Fund', paidKey: 'pensionPaid', amountKey: 'pensionAmount' }
              ].map((item) => (
                <div key={item.key} className="p-6 rounded-xl border-2" style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}>
                  <label className="flex items-center gap-3 mb-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentPaymentRecord[item.paidKey] || false}
                      onChange={(e) => updatePaymentTracking(item.paidKey, e.target.checked)}
                      disabled={isFinalized}
                      className="w-5 h-5"
                    />
                    <span className="font-bold text-lg" style={{ color: theme.colors.text }}>{item.label}</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Enter amount"
                    value={currentPaymentRecord[item.amountKey] || ''}
                    onChange={(e) => updatePaymentTracking(item.amountKey, e.target.value)}
                    disabled={isFinalized}
                    className="w-full px-4 py-3 border-2 rounded-lg text-lg font-semibold"
                    style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
                  />
                </div>
              ))}
            </div>
            
            <textarea
              placeholder="Additional notes..."
              value={currentPaymentRecord.notes || ''}
              onChange={(e) => updatePaymentTracking('notes', e.target.value)}
              disabled={isFinalized}
              rows={4}
              className="w-full px-4 py-3 border-2 rounded-lg"
              style={{ backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border, color: theme.colors.text }}
            />
          </div>

          {/* Finalize Button */}
          <div className="flex justify-center">
            {isFinalized ? (
              <button
                onClick={unfinalizeMonth}
                className="flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg border-2"
                style={{ backgroundColor: theme.colors.medium, color: theme.colors.background, borderColor: theme.colors.medium }}
              >
                <Unlock size={24} />
                Unfinalize Month
              </button>
            ) : (
              <button
                onClick={finalizeMonth}
                disabled={!finalizationStatus.canFinalize}
                className="flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg border-2 disabled:opacity-50"
                style={{ 
                  backgroundColor: finalizationStatus.canFinalize ? theme.colors.dark : theme.colors.medium,
                  color: theme.colors.background,
                  borderColor: finalizationStatus.canFinalize ? theme.colors.dark : theme.colors.medium
                }}
              >
                <Lock size={24} />
                {finalizationStatus.canFinalize ? 'Finalize Month' : 'Complete All Payments First'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NannyTracker;
