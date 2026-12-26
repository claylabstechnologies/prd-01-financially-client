import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus2, ArrowRight } from 'lucide-react';
import ClientForm from '../components/clients/ClientForm';
import ClientList from '../components/clients/ClientList';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import TableToolbar from '../components/common/TableToolbar';

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingClient, setEditingClient] = useState(null);
  const [recentlyCreatedClient, setRecentlyCreatedClient] = useState(null);
  const navigate = useNavigate();
  const { showToast, confirmDelete } = useToast();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredClients = clients.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.requirement?.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await API.get('/clients');
      setClients(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching clients:', error);
      setLoading(false);
    }
  };

  // Navigate to Quotations with client pre-selected
  const handleCreateQuote = (client) => {
    navigate('/quotations', { state: { clientName: client.name } });
  };

  // Create
  const handleAddClient = async (newClient) => {
    try {
      const response = await API.post('/clients', newClient);
      setClients([response.data, ...clients]);
      setRecentlyCreatedClient(response.data);
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  // Update
  const handleUpdateClient = async (id, updatedData) => {
    try {
      const response = await API.put(`/clients/${id}`, updatedData);
      setClients(clients.map((client) => (client._id === id ? response.data : client)));
      setEditingClient(null);
      showToast('Client updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating client:', error);
    }
  };

  // Delete
  const handleDeleteClient = async (id) => {
    const confirmed = await confirmDelete('Are you sure you want to delete this client?');
    if (!confirmed) return;
    try {
      await API.delete(`/clients/${id}`);
      setClients(clients.filter((client) => client._id !== id));
      if (recentlyCreatedClient?._id === id) setRecentlyCreatedClient(null);
      showToast('Client deleted successfully!', 'success');
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const handleEditClick = (client) => {
    setEditingClient(client);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Clients</h1>
        <p className="text-gray-600 mt-1">Manage your client requirements and set minimum quotes.</p>
      </div>

      {/* 1-Click Next Step Banner right after Client Creation */}
      {recentlyCreatedClient && (
        <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-purple-900">
              Client &quot;{recentlyCreatedClient.name}&quot; created successfully!
            </p>
            <p className="text-xs text-purple-700">
              Ready to generate a smart quotation and auto-create their invoice?
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCreateQuote(recentlyCreatedClient)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 transition-colors"
          >
            <FilePlus2 size={16} /> Create Quotation <ArrowRight size={16} />
          </button>
        </div>
      )}

      <ClientForm
        onAddClient={handleAddClient}
        onUpdateClient={handleUpdateClient}
        editingClient={editingClient}
        onCancelEdit={() => setEditingClient(null)}
      />

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Clients</h2>
        <div className="mb-4 rounded-xl overflow-hidden border border-gray-200 bg-white">
          <TableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            placeholder="Search clients by name, email, or requirement..."
          />
        </div>
        {loading ? (
          <div className="text-gray-500">Loading clients from database...</div>
        ) : (
          <ClientList
            clients={filteredClients}
            onEdit={handleEditClick}
            onDelete={handleDeleteClient}
            onCreateQuote={handleCreateQuote}
          />
        )}
      </div>
    </div>
  );
};

export default ClientsPage;