import Button from '../common/Button';
import { Mail, CheckCircle } from 'lucide-react';

const InvoiceRow = ({ invoice, onUpdatePayment, onSendReminder }) => {
  const isPaid = invoice.pending === 0 || invoice.status === 'Paid';

  // Readable date format
  const formattedDate = new Date(invoice.dueDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="py-4 px-4">
        <p className="font-semibold text-gray-800">{invoice.clientName}</p>
        <p className="text-xs text-gray-500">Due: {formattedDate}</p>
      </td>
      <td className="py-4 px-4 text-gray-800 font-medium">₹{Number(invoice.totalAmount).toLocaleString()}</td>
      <td className="py-4 px-4 text-green-600 font-medium">₹{Number(invoice.paid).toLocaleString()}</td>
      <td className="py-4 px-4 text-red-500 font-medium">₹{Number(invoice.pending).toLocaleString()}</td>
      <td className="py-4 px-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          isPaid ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
        }`}>
          {isPaid ? 'Paid' : 'Pending'}
        </span>
      </td>
      <td className="py-4 px-4">
        <div className="flex gap-2">
          {!isPaid && (
            <>
              <Button 
                variant="secondary" 
                className="!px-3 !py-1 text-xs"
                onClick={() => onUpdatePayment(invoice._id, invoice.pending)}
              >
                <CheckCircle size={14} /> Mark Paid
              </Button>
              <Button 
                variant="primary" 
                className="!px-3 !py-1 text-xs bg-blue-100 !text-blue-700 hover:bg-blue-200"
                onClick={() => onSendReminder(invoice)}
              >
                <Mail size={14} /> Remind
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

export default InvoiceRow;