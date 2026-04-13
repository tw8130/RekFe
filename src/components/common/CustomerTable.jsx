import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from 'lucide-react';

const CustomerTable = ({ customers, loading, isSupervisor, isAdmin }) => {
  const navigate = useNavigate();

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-KE', {
      style: 'currency', currency: 'KES', minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(numAmount);
  };

  // Format date as DD/MM/YY
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Never';
      // Add 3 hours for East African Time (UTC+3)
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    } catch { 
      return 'Never';
    }
  };

  const getOfficerInfo = (customer) => {
    const assignedTo = customer.assignedTo;
    if (!assignedTo) return null;
    if (typeof assignedTo === 'object') {
      return {
        name: assignedTo.fullName || assignedTo.name || assignedTo.username || 'Unknown',
        role: assignedTo.role || 'officer',
        userId: assignedTo._id || assignedTo.id
      };
    }
    return { name: 'Officer', role: 'officer', userId: assignedTo };
  };

  const handleRowClick = (customerId) => {
    navigate(`/customers/${customerId}`);
  };

  if (loading) {
    return <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!customers || customers.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-50 flex items-center justify-center">
          <User size={24} className="text-ncb-text" />
        </div>
        <p className="text-xs font-medium text-ncb-heading mb-1">No Customers Found</p>
        <p className="text-[10px] text-ncb-text">
          {isSupervisor || isAdmin ? 'Add a new customer to get started' : 'No customers are assigned to you yet'}
        </p>
      </div>
    );
  }

  const showAssignedColumn = isSupervisor || isAdmin;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-3 py-1.5 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customer</th>
            <th className="px-3 py-1.5 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Contact</th>
            <th className="px-3 py-1.5 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Account No.</th>
            {showAssignedColumn && (
              <th className="px-3 py-1.5 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Assigned Officer</th>
            )}
            <th className="px-3 py-1.5 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Loan Balance</th>
            <th className="px-3 py-1.5 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Arrears</th>
            <th className="px-3 py-1.5 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Last Payment</th>
            <th className="px-3 py-1.5 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {customers.map((customer) => {
            const arrearsAmount = parseFloat(customer.arrears || 0);
            const isInArrears = arrearsAmount > 0;
            const arrearsColor = isInArrears ? 'text-error' : 'text-success';
            const officerInfo = getOfficerInfo(customer);
            
            // Get account number - prefer accountNumber, fallback to customerId, then show 'N/A'
            const accountNumber = customer.accountNumber || customer.customerId || 'N/A';
            
            return (
              <tr 
                key={customer._id || customer.id} 
                onClick={() => handleRowClick(customer._id || customer.id)}
                className="hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <td className="px-3 py-1.5">
                  <p className="text-[10px] font-medium text-ncb-heading">{customer.name || 'Unnamed'}</p>
                </td>
                <td className="px-3 py-1.5">
                  <p className="text-[10px] text-ncb-text">{customer.phoneNumber || 'N/A'}</p>
                </td>
                <td className="px-3 py-1.5">
                  <p className="text-[10px] text-ncb-text">{accountNumber}</p>
                </td>
                {showAssignedColumn && (
                  <td className="px-3 py-1.5">
                    {officerInfo ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-ncb-heading/10 flex items-center justify-center">
                          <span className="text-[9px] font-semibold text-ncb-heading">
                            {officerInfo.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-ncb-heading">{officerInfo.name}</p>
                          <p className="text-[9px] text-ncb-text capitalize">{officerInfo.role}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                          <User size={10} className="text-ncb-text" />
                        </div>
                        <span className="text-[10px] text-ncb-text-light italic">Unassigned</span>
                      </div>
                    )}
                  </td>
                )}
                <td className="px-3 py-1.5 text-right">
                  <span className="text-[10px] font-semibold text-ncb-heading">{formatCurrency(customer.loanBalance)}</span>
                </td>
                <td className="px-3 py-1.5 text-right">
                  <span className={`text-[10px] font-semibold ${arrearsColor}`}>{formatCurrency(customer.arrears)}</span>
                </td>
                <td className="px-3 py-1.5">
                  <span className="text-[10px] text-ncb-text">{formatDate(customer.lastPaymentDate)}</span>
                </td>
                <td className="px-3 py-1.5 text-center">
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium ${isInArrears ? 'bg-error/10 text-error' : 'bg-success/10 text-success'}`}>
                    {isInArrears ? 'Arrears' : 'Current'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CustomerTable;