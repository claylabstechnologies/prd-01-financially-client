import Card from '../common/Card';
import Button from '../common/Button';
import { Edit2, Trash2 } from 'lucide-react'; // Icons for edit and delete

const ClientList = ({ clients, onEdit, onDelete, onCreateQuote }) => {
  if (clients.length === 0) {
    return (
      <Card className="text-center py-8">
        <p className="text-gray-500">No clients found in the database. Add one above!</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      {clients.map((client) => (
        <Card key={client._id} className="hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-bold text-gray-800">{client.name}</h3>

              <div className="flex items-center gap-3">
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                  Min: ₹{client.minAmount}
                </span>

                {/* Actions: Edit & Delete */}
                <div className="flex gap-2 text-gray-400">
                  <button onClick={() => onEdit(client)} className="hover:text-blue-600 transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => onDelete(client._id)} className="hover:text-red-600 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 mb-3">{client.email}</p>
            <div className="bg-gray-50 p-3 rounded-md text-sm text-gray-700 line-clamp-3 mb-4">
              {client.requirement}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCreateQuote(client)}
            className="px-2.5 py-1 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
          >
            Create Quote
          </button>
        </Card>
      ))}
    </div>
  );
};

export default ClientList;