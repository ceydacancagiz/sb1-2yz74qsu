import { useState } from 'react';
import ProposalForm from './components/ProposalForm';
import ProposalPreview from './components/ProposalPreview';

interface ProposalItem {
  id: string;
  productName: string;
  price: string;
}

interface ProposalFormData {
  customerName: string;
  proposalDate: string;
  authorizedPerson: string;
  items: ProposalItem[];
}

function App() {
  const [proposalData, setProposalData] = useState<ProposalFormData | null>(null);

  const handleFormSubmit = (data: ProposalFormData) => {
    setProposalData(data);
  };

  const handleBack = () => {
    setProposalData(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <img src="/download.png" alt="Avasya Logo" className="h-16 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Teklif Formu Oluşturucu</h1>
          <p className="text-gray-600 mt-2">Profesyonel teklif formlarınızı kolayca oluşturun</p>
        </div>

        {!proposalData ? (
          <ProposalForm onSubmit={handleFormSubmit} />
        ) : (
          <ProposalPreview data={proposalData} onBack={handleBack} />
        )}
      </div>
    </div>
  );
}

export default App;
