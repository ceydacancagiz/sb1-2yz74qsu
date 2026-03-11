import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface ProposalFormData {
  customerName: string;
  proposalDate: string;
  authorizedPerson: string;
  currency: string;
  items: ProposalItem[];
}

interface ProposalItem {
  id: string;
  productName: string;
  quantity: string;
  price: string;
}

interface ProposalFormProps {
  onSubmit: (data: ProposalFormData) => void;
  initialData?: ProposalFormData;
}

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Doları' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'TRY', symbol: '₺', name: 'Türk Lirası' },
  { code: 'GBP', symbol: '£', name: 'İngiliz Sterlini' },
];

export default function ProposalForm({ onSubmit, initialData }: ProposalFormProps) {
  const defaultData: ProposalFormData = initialData || {
    customerName: '',
    proposalDate: new Date().toISOString().split('T')[0],
    authorizedPerson: '',
    currency: 'USD',
    items: [{ id: '1', productName: '', quantity: '', price: '' }],
  };

  const [formData, setFormData] = useState<ProposalFormData>(defaultData);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { id: Date.now().toString(), productName: '', quantity: '', price: '' },
      ],
    });
  };

  const removeItem = (id: string) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter((item) => item.id !== id),
      });
    }
  };

  const updateItem = (id: string, field: keyof ProposalItem, value: string) => {
    setFormData({
      ...formData,
      items: formData.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity) || 1;
      const price = parseFloat(item.price) || 0;
      return sum + (quantity * price);
    }, 0);
  };

  const getCurrencySymbol = () => {
    return currencies.find(c => c.code === formData.currency)?.symbol || '$';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">Yeni Teklif Oluştur</h2>
      <p className="text-gray-600 mb-8">Müşterinize gönderilecek profesyonel teklifi hazırlayın</p>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Müşteri Adı *
            </label>
            <input
              type="text"
              required
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              placeholder="Örn: Cansu Topkurulu"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Teklif Tarihi *
            </label>
            <input
              type="date"
              required
              value={formData.proposalDate}
              onChange={(e) => setFormData({ ...formData, proposalDate: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Şirket Yetkilisi *
            </label>
            <input
              type="text"
              required
              value={formData.authorizedPerson}
              onChange={(e) => setFormData({ ...formData, authorizedPerson: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              placeholder="Örn: Yeşim SAÇLI"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Para Birimi *
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
            >
              {currencies.map(curr => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} - {curr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t-2 pt-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-800">Ürün/Hizmetler</h3>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-md hover:shadow-lg font-medium"
            >
              <Plus size={20} />
              Ürün Ekle
            </button>
          </div>

          <div className="space-y-3">
            {formData.items.map((item) => (
              <div key={item.id} className="flex gap-3 items-start bg-gray-50 p-4 rounded-lg">
                <input
                  type="text"
                  required
                  value={item.productName}
                  onChange={(e) => updateItem(item.id, 'productName', e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  placeholder="Ürün/Hizmet Açıklaması"
                />
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-center"
                  placeholder="Adet"
                  title="Adet"
                />
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={item.price}
                  onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-right"
                  placeholder="Fiyat"
                  title="Birim Fiyat"
                />
                <span className="px-3 py-2 text-gray-700 font-medium min-w-12">
                  {getCurrencySymbol()}
                </span>
                {formData.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Sil"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t-2 border-gray-200">
            <div className="flex justify-end items-center gap-4">
              <span className="text-lg font-semibold text-gray-700">Genel Toplam:</span>
              <div className="flex items-center gap-1">
                <span className="text-3xl font-bold text-red-600">
                  {calculateTotal().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-2xl font-bold text-red-600">{getCurrencySymbol()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-8 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all shadow-md hover:shadow-lg"
          >
            Teklif Önizleme
          </button>
        </div>
      </form>
    </div>
  );
}
