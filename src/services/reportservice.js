// services/reportservice.js
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

class ReportService {
  // Format currency for Kenya Shillings
  formatCurrency(amount) {
    return `KES ${parseFloat(amount || 0).toLocaleString()}`;
  }

  formatDate(date) {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-KE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  formatDateTime(date) {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-KE', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Generate Excel Report
  generateExcelReport(data, officerName, reportType) {
    const workbook = XLSX.utils.book_new();
    const timestamp = this.formatDateTime(new Date());

    // Executive Summary Sheet
    const summaryData = [
      [`${reportType.toUpperCase()} REPORT - ${officerName}`],
      [`Generated: ${timestamp}`],
      [],
      ['OFFICER DETAILS', '', '', 'PERFORMANCE SUMMARY', ''],
      [],
      ['Name:', officerName, '', 'Collection Rate:', `${data.summary?.collectionRate || 0}%`],
      ['Email:', data.officer?.email || 'N/A', '', 'Call Conversion:', `${data.summary?.callConversion || 0}%`],
      ['Loan Type:', data.officer?.loanType || 'N/A', '', 'Efficiency:', `${data.summary?.efficiency || 0}/10`],
      ['Phone:', data.officer?.phone || 'N/A', '', 'Customer Satisfaction:', `${data.summary?.satisfaction || 0}/5`],
      ['Join Date:', this.formatDate(data.officer?.joinDate), '', '', ''],
      [],
      ['KEY METRICS'],
      [],
      ['Metric', 'Value', 'Target', 'Status'],
      ['Total Collections', this.formatCurrency(data.summary?.totalCollections), 'KES 400,000', data.summary?.totalCollections >= 400000 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Monthly Collections', this.formatCurrency(data.summary?.monthlyCollections), 'KES 150,000', data.summary?.monthlyCollections >= 150000 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Weekly Collections', this.formatCurrency(data.summary?.weeklyCollections), 'KES 40,000', data.summary?.weeklyCollections >= 40000 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ["Today's Collections", this.formatCurrency(data.summary?.todayCollections), 'KES 10,000', data.summary?.todayCollections >= 10000 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Assigned Customers', data.summary?.assignedCustomers || 0, '15', data.summary?.assignedCustomers >= 15 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Active Customers', data.summary?.activeCustomers || 0, '12', data.summary?.activeCustomers >= 12 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Overdue Customers', data.summary?.overdueCustomers || 0, '0', data.summary?.overdueCustomers === 0 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Calls Today', data.summary?.callsToday || 0, '15', data.summary?.callsToday >= 15 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Calls This Week', data.summary?.callsWeek || 0, '75', data.summary?.callsWeek >= 75 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Completed Assignments', data.summary?.completedAssignments || 0, '10', data.summary?.completedAssignments >= 10 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Pending Collections', this.formatCurrency(data.summary?.pendingCollections), 'KES 0', data.summary?.pendingCollections === 0 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      ['Overdue Amount', this.formatCurrency(data.summary?.overdueAmount), 'KES 0', data.summary?.overdueAmount === 0 ? '✓ TARGET MET' : '✗ BELOW TARGET'],
      [],
      ['PERFORMANCE COMMENTARY'],
      [`• Collection rate is ${data.summary?.collectionRate || 0}% - ${data.summary?.collectionRate >= 80 ? 'meeting target' : 'below target'}`],
      [`• ${data.summary?.overdueCustomers || 0} customer(s) currently overdue - ${data.summary?.overdueCustomers === 0 ? 'good standing' : 'immediate attention required'}`],
      [`• Daily call volume: ${data.summary?.callsToday || 0} of 15 target (${Math.round((data.summary?.callsToday || 0) / 15 * 100)}% achievement)`],
      [`• Portfolio value: ${this.formatCurrency(data.summary?.totalCollections)} total collected`],
      [`• Call conversion rate: ${data.summary?.callConversion || 0}% - needs improvement`],
      [`• ${data.summary?.completedAssignments || 0} assignments completed this week`]
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    summarySheet['!cols'] = [{wch:25}, {wch:20}, {wch:20}, {wch:25}, {wch:20}];
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Executive Summary');

    // Collections Details Sheet
    if (data.transactions && data.transactions.length > 0) {
      const collectionsData = [
        ['COLLECTIONS TRANSACTIONS'],
        [`Generated: ${timestamp}`],
        [],
        ['Date', 'Transaction ID', 'Customer Name', 'Phone Number', 'Amount (KES)', 'Status', 'Receipt', 'Loan Type', 'Payment Method']
      ];
      
      data.transactions.forEach(t => {
        collectionsData.push([
          this.formatDate(t.createdAt),
          t.transactionId || t.id,
          t.customerName || 'Unknown',
          t.phoneNumber || 'N/A',
          t.amount,
          t.status,
          t.mpesaReceiptNumber || 'N/A',
          t.loanType || 'Not Specified',
          t.paymentMethod || 'M-PESA'
        ]);
      });
      
      collectionsData.push([], [], ['SUMMARY STATISTICS']);
      collectionsData.push(['Total Transactions:', data.transactions.length]);
      collectionsData.push(['Total Amount:', this.formatCurrency(data.transactions.reduce((sum, t) => sum + (t.amount || 0), 0))]);
      collectionsData.push(['Average Transaction:', this.formatCurrency(data.transactions.reduce((sum, t) => sum + (t.amount || 0), 0) / data.transactions.length)]);
      collectionsData.push(['Success Rate:', `${Math.round(data.transactions.filter(t => t.status === 'SUCCESS').length / data.transactions.length * 100)}%`]);
      
      const collectionsSheet = XLSX.utils.aoa_to_sheet(collectionsData);
      collectionsSheet['!cols'] = [{wch:12}, {wch:15}, {wch:25}, {wch:15}, {wch:12}, {wch:10}, {wch:12}, {wch:15}, {wch:12}];
      XLSX.utils.book_append_sheet(workbook, collectionsSheet, 'Collections Details');
    }

    // Assigned Customers Sheet
    if (data.customers && data.customers.length > 0) {
      const customersData = [
        ['ASSIGNED CUSTOMERS PORTFOLIO'],
        [`Generated: ${timestamp}`],
        [],
        ['Customer Name', 'Phone Number', 'Loan Type', 'Loan Amount', 'Arrears', 'Status', 'Last Contact', 'Next Follow-up', 'Promise Amount', 'Promise Date']
      ];
      
      data.customers.forEach(c => {
        customersData.push([
          c.name,
          c.phoneNumber,
          c.loanType || 'Standard',
          this.formatCurrency(c.loanBalance),
          this.formatCurrency(c.arrears),
          c.status || 'ACTIVE',
          this.formatDate(c.lastContactDate),
          this.formatDate(c.nextFollowUp),
          this.formatCurrency(c.promiseAmount),
          this.formatDate(c.promiseDate)
        ]);
      });
      
      customersData.push([], [], ['PORTFOLIO SUMMARY']);
      customersData.push(['Total Customers:', data.customers.length]);
      customersData.push(['Active Customers:', data.customers.filter(c => c.status === 'ACTIVE').length]);
      customersData.push(['Overdue Customers:', data.customers.filter(c => parseFloat(c.arrears) > 0).length]);
      customersData.push(['Total Loan Amount:', this.formatCurrency(data.customers.reduce((sum, c) => sum + parseFloat(c.loanBalance || 0), 0))]);
      customersData.push(['Total Arrears:', this.formatCurrency(data.customers.reduce((sum, c) => sum + parseFloat(c.arrears || 0), 0))]);
      customersData.push(['Customers with Promises:', data.customers.filter(c => c.promiseAmount).length]);
      
      const customersSheet = XLSX.utils.aoa_to_sheet(customersData);
      customersSheet['!cols'] = [{wch:25}, {wch:15}, {wch:12}, {wch:15}, {wch:12}, {wch:10}, {wch:12}, {wch:12}, {wch:15}, {wch:12}];
      XLSX.utils.book_append_sheet(workbook, customersSheet, 'Assigned Customers');
    }

    // Write file
    XLSX.writeFile(workbook, `${officerName}_Performance_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  // Generate PDF Report
  async generatePDFReport(element, officerName) {
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= (pdf.internal.pageSize.getHeight() - position);
      
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }
      
      pdf.save(`${officerName}_Performance_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF generation error:', error);
      throw error;
    }
  }

  // Generate Image Report (PNG)
  async generateImageReport(element, officerName) {
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });
      
      const link = document.createElement('a');
      link.download = `${officerName}_Performance_Report_${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Image generation error:', error);
      throw error;
    }
  }
}

export default new ReportService();