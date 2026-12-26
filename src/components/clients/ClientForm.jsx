import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Input from '../common/Input';
import Button from '../common/Button';

const ClientForm = ({ onAddClient, onUpdateClient, editingClient, onCancelEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    requirement: '',
    minAmount: ''
  });

  // Client edit button click pannum pothu, form-la data auto-fill aaga
  useEffect(() => {
    if (editingClient) {
      setFormData({
        name: editingClient.name,
        email: editingClient.email,
        requirement: editingClient.requirement,
        minAmount: editingClient.minAmount
      });
    } else {
      // Edit mode illana form empty aakidu
      setFormData({ name: '', email: '', requirement: '', minAmount: '' });
    }
  }, [editingClient]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingClient) {
      onUpdateClient(editingClient._id, formData); // MongoDB ID use pandrom (_id)
    } else {
      onAddClient(formData);
    }
    setFormData({ name: '', email: '', requirement: '', minAmount: '' });
  };

  return (
    <Card>
      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        {editingClient ? 'Edit Client Details' : 'Add New Client & Requirement'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Client Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. John Doe"
            required
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="client@example.com"
            required
          />
        </div>
        
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-sm font-medium text-gray-700">Project Requirement</label>
          <textarea
            name="requirement"
            value={formData.requirement}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            rows="4"
            placeholder="Paste the client's requirement here..."
            required
          ></textarea>
        </div>

        <div className="md:w-1/2">
          <Input
            label="Minimum Amount"
            name="minAmount"
            type="number"
            value={formData.minAmount}
            onChange={handleChange}
            placeholder="e.g. 5000"
            required
          />
        </div>
        
        <div className="flex justify-end gap-3 pt-2">
          {editingClient && (
            <Button type="button" variant="secondary" onClick={onCancelEdit}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="primary">
            {editingClient ? 'Update Client' : 'Save Client Details'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default ClientForm;