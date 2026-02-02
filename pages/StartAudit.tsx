import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { apiClient } from '../api/client';

export const StartAudit: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Finance',
    country: 'USA',
    description: ''
  });

  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [createdCompanyId, setCreatedCompanyId] = useState<string | null>(null);

  const handleNext = async () => {
    if (step === 1) {
       setLoading(true);
       try {
         const company = await apiClient.createCompany(formData);
         setCreatedCompanyId(company.id);
         setStep(2);
       } finally {
         setLoading(false);
       }
    } else if (step === 2) {
       if (files.length === 0) return;
       setLoading(true);
       try {
         if (createdCompanyId) {
            await apiClient.uploadDocuments(createdCompanyId, files);
            setStep(3);
         }
       } finally {
         setLoading(false);
       }
    } else if (step === 3) {
       setLoading(true);
       try {
         if (createdCompanyId) {
           await apiClient.startAudit(createdCompanyId);
           navigate(`/companies`);
         }
       } finally {
         setLoading(false);
       }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: File[] = Array.from(e.target.files);
      const uniqueNewFiles = newFiles.filter(nf => !files.some(f => f.name === nf.name));
      setFiles([...files, ...uniqueNewFiles]);
    }
  };

  const removeFile = (idx: number) => {
    setFiles(files.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="mb-10 flex justify-center">
         <div className="flex gap-4">
            {[1, 2, 3].map(s => (
                <div key={s} className={`h-2 w-16 rounded-full transition-all duration-500 ${step >= s ? 'bg-black' : 'bg-gray-200'}`}></div>
            ))}
         </div>
      </div>

      <div className="bg-white rounded-[32px] p-10 shadow-sm relative overflow-hidden">
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Audit</h2>
                <p className="text-gray-500">Enter company details to initialize.</p>
            </div>
            
            <div className="space-y-5">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 pl-1">Company Name</label>
                    <input 
                        type="text"
                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-medium focus:ring-2 focus:ring-black/10 outline-none transition-all placeholder:text-gray-300"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Acme Corp"
                    />
                </div>
                <div className="grid grid-cols-2 gap-5">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 pl-1">Category</label>
                        <div className="relative">
                            <select 
                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-medium focus:ring-2 focus:ring-black/10 outline-none appearance-none"
                                value={formData.category}
                                onChange={e => setFormData({...formData, category: e.target.value})}
                            >
                                <option>Finance</option>
                                <option>Retail</option>
                                <option>Logistics</option>
                                <option>Technology</option>
                                <option>Healthcare</option>
                            </select>
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 pl-1">Country</label>
                        <input 
                            type="text"
                            className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-medium focus:ring-2 focus:ring-black/10 outline-none"
                            value={formData.country}
                            onChange={e => setFormData({...formData, country: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 pl-1">Description</label>
                    <textarea 
                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-medium focus:ring-2 focus:ring-black/10 outline-none h-32 resize-none"
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                    ></textarea>
                </div>
            </div>
          </div>
        )}

        {step === 2 && (
            <div className="animate-fadeIn space-y-6">
                 <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload Documents</h2>
                    <p className="text-gray-500">Attach PDFs for analysis.</p>
                </div>
                
                <div 
                    className="border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white group-hover:shadow-md transition-all">
                        <UploadCloud className="h-8 w-8 text-black" />
                    </div>
                    <p className="text-gray-900 font-bold text-lg">Click to upload</p>
                    <p className="text-gray-400 text-sm mt-1">PDF files only (Max 10MB each)</p>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="application/pdf"
                        multiple 
                        onChange={handleFileChange}
                    />
                </div>

                {files.length > 0 && (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {files.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                                        <File size={18} className="text-gray-400" />
                                    </div>
                                    <span className="text-sm font-bold text-gray-900">{file.name}</span>
                                </div>
                                <button onClick={() => removeFile(idx)} className="text-gray-400 hover:text-red-500 text-sm font-medium px-3 py-1 hover:bg-red-50 rounded-lg transition-colors">Remove</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}

        {step === 3 && (
            <div className="text-center py-12 animate-fadeIn">
                <div className="w-24 h-24 bg-black rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                    <CheckCircle className="text-white w-10 h-10" />
                </div>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Ready to Launch</h2>
                <p className="text-gray-500 text-lg mb-10 max-w-md mx-auto">
                    Initiating audit for <strong>{formData.name}</strong> with <strong>{files.length} documents</strong>.
                </p>
                <div className="bg-gray-50 rounded-2xl p-6 max-w-sm mx-auto text-left">
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Process Manifest</p>
                     <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-700">Data Extraction</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-700">Compliance Check</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-700">Risk Assessment</span>
                        </div>
                     </div>
                </div>
            </div>
        )}

        <div className="flex justify-between mt-12 pt-8 border-t border-gray-100">
            {step > 1 ? (
                <button 
                    onClick={() => setStep(step - 1)}
                    className="flex items-center gap-2 text-gray-500 hover:text-black font-bold px-4 py-2"
                >
                    <ArrowLeft size={20} /> Back
                </button>
            ) : (
                <div></div>
            )}
            
            <button
                onClick={handleNext}
                disabled={loading || (step === 1 && !formData.name) || (step === 2 && files.length === 0)}
                className={`flex items-center gap-3 px-8 py-3.5 rounded-full font-bold text-white shadow-lg transition-all transform hover:scale-105 ${
                    loading || (step === 1 && !formData.name) || (step === 2 && files.length === 0)
                    ? 'bg-gray-300 cursor-not-allowed shadow-none'
                    : 'bg-black hover:bg-gray-900'
                }`}
            >
                {loading ? 'Processing...' : step === 3 ? 'Start Audit' : 'Next Step'}
                {!loading && <ArrowRight size={20} />}
            </button>
        </div>
      </div>
    </div>
  );
};