import { Download, Phone, Mail, MapPin, CreditCard as Edit } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { supabase } from '../lib/supabase';

interface ProposalItem {
  id: string;
  productName: string;
  quantity: string;
  price: string;
}

interface ProposalData {
  customerName: string;
  proposalDate: string;
  authorizedPerson: string;
  currency: string;
  items: ProposalItem[];
}

interface ProposalPreviewProps {
  data: ProposalData;
  onBack: () => void;
  onEdit: () => void;
}

const currencies: { [key: string]: { symbol: string; name: string } } = {
  USD: { symbol: '$', name: 'US Doları' },
  EUR: { symbol: '€', name: 'Euro' },
  TRY: { symbol: '₺', name: 'Türk Lirası' },
  GBP: { symbol: '£', name: 'İngiliz Sterlini' },
};

export default function ProposalPreview({ data, onBack, onEdit }: ProposalPreviewProps) {
  const calculateTotal = () => {
    return data.items.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity) || 1;
      const price = parseFloat(item.price) || 0;
      return sum + (quantity * price);
    }, 0);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getCurrencySymbol = () => {
    return currencies[data.currency]?.symbol || '$';
  };

  const generatePDF = async () => {
    const total = calculateTotal();

    await supabase.from('proposals').insert({
      customer_name: data.customerName,
      proposal_date: data.proposalDate,
      authorized_person: data.authorizedPerson,
      notes: `Para Birimi: ${data.currency}`,
      total: total,
    }).select().single().then(async ({ data: proposal, error }) => {
      if (error) {
        console.error('Error saving proposal:', error);
        return;
      }

      if (proposal) {
        const items = data.items.map((item, index) => ({
          proposal_id: proposal.id,
          product_name: item.productName,
          price: parseFloat(item.price) || 0,
          order_index: index,
        }));

        await supabase.from('proposal_items').insert(items);
      }
    });

    const element = document.getElementById('proposal-preview');
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 0;

    pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
    pdf.save(`teklif_${data.customerName}_${formatDate(data.proposalDate)}.pdf`);
  };

  const total = calculateTotal();

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium"
          >
            Geri Dön
          </button>
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium"
          >
            <Edit size={20} />
            Düzenle
          </button>
        </div>
        <button
          onClick={generatePDF}
          className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-md hover:shadow-lg font-medium"
        >
          <Download size={20} />
          PDF İndir
        </button>
      </div>

      <div id="proposal-preview" className="bg-white p-12 shadow-lg">
        <div className="flex justify-between items-start mb-12">
          <img src="/download.png" alt="Avasya Logo" className="h-12" />
          <div className="text-right text-gray-800 font-medium text-lg">
            {formatDate(data.proposalDate)}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">
            Sn. {data.customerName};
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Taşıma hizmetlerine yönelik olarak göstermiş olduğunuz ilgi ve güven için teşekkür ederiz.
            Talep etmiş olduğunuz hizmetlerimize yönelik teklifimiz aşağıda değerlendirmelerinize
            sunulmuştur.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Teklifimiz hakkında her türlü soru ve görüşlerinizi bekler, iyi çalışmalar dileriz.
          </p>
          <p className="text-gray-700 font-medium mt-2">
            Saygılarımızla,
          </p>
        </div>

        <div className="mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-red-600 text-white">
                <th className="border border-red-600 px-4 py-3 text-left font-semibold">
                  Ürün Açıklaması
                </th>
                <th className="border border-red-600 px-4 py-3 text-center font-semibold w-20">
                  Adet
                </th>
                <th className="border border-red-600 px-4 py-3 text-right font-semibold w-40">
                  Birim Fiyat
                </th>
                <th className="border border-red-600 px-4 py-3 text-right font-semibold w-40">
                  Toplam
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, index) => {
                const quantity = parseFloat(item.quantity) || 1;
                const price = parseFloat(item.price) || 0;
                const itemTotal = quantity * price;
                return (
                  <tr key={index} className="border-b">
                    <td className="border border-gray-300 px-4 py-3 text-gray-800">
                      {item.productName}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center text-gray-800">
                      {quantity}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-right text-gray-800">
                      {price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {getCurrencySymbol()}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-right text-gray-800 font-semibold">
                      {itemTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {getCurrencySymbol()}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-gray-50">
                <td colSpan={3} className="border border-gray-300 px-4 py-3 text-right font-bold text-gray-800">
                  GENEL TOPLAM
                </td>
                <td className="border border-gray-300 px-4 py-3 text-right font-bold text-red-600 text-lg">
                  {total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {getCurrencySymbol()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mb-8 space-y-4 text-sm text-gray-700">
          <p className="leading-relaxed">
            Taşınacak envanterin 17 fazda taşınacağı düşünülerek tekliflendirme ve planlama yapılmıştır.
            Bu planda herhangi bir değişiklik yapılması durumunda ilave her bir faz yada envanter
            yoğunluğunun fazla olması durumunda ilave her bir faz için yeniden belirlenen
            sigorta,işçilik,nakliye/hammaliye bedelleri ayrıca fatura edilecektir.
          </p>

          <div>
            <h3 className="font-bold text-gray-800 mb-2">FİYATLAR VE ÖDEME</h3>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Teklifimizde yer alan fiyatlar {currencies[data.currency]?.name || 'Amerikan Doları'} cinsinden verilmiş olup, KDV dahil değildir.</li>
              <li>Döviz dönüşümlerine fatura tarihindeki T.C.M.B Döviz satış kuru kullanılacaktır.</li>
              <li>Teklifimizde yer alan hizmetlerin faturası hizmetin tamamlanmasını müteakip tek seferde fatura edilecek olup, ödeme vadesi 30 gündür.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-800 mb-2">GEÇERLİLİK SÜRESİ</h3>
            <ul className="list-disc list-inside ml-2">
              <li>Teklifimiz gizli olup, 15 gün süre ile geçerlidir.</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end mb-12">
          <div className="text-right">
            <p className="font-bold text-gray-800">{data.authorizedPerson}</p>
            <p className="text-sm text-gray-600">Kıdemli Satış Müdürü</p>
            <p className="text-sm text-gray-600">Avasya Teknoloji San. Ve Dış Tic. Ltd. Şti.</p>
            <p className="text-sm text-gray-600">Mobile: 05324366342</p>
            <p className="text-sm text-gray-600">Email: yesim.sacli@avasya.com.tr</p>
          </div>
        </div>

        <div className="border-t pt-6 space-y-6">
          <div className="flex justify-between items-center text-sm text-gray-700">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={18} className="text-red-600" />
                <div>
                  <p className="font-medium text-gray-800">Adres</p>
                  <p>Yukari Dudullu Mh. Necip Fazil Blv.</p>
                  <p>Keyap Sit. D Blk No:60 Ümraniye, İST</p>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Phone size={18} className="text-red-600" />
                <div>
                  <p className="font-medium text-gray-800">Telefon</p>
                  <p>t: +90 216 415 45 45</p>
                  <p>f: +90 216 364 59 69</p>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Mail size={18} className="text-red-600" />
                <div>
                  <p className="font-medium text-gray-800">İletişim</p>
                  <p>bilgi@avasya.com.tr</p>
                  <p>www.avasya.com.tr</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-8 pt-6 border-t">
          <img src="/download.png" alt="Avasya Logo" className="h-10 opacity-80" />
        </div>
      </div>
    </div>
  );
}
