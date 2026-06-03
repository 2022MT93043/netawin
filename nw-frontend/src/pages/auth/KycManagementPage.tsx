import React, { useState, useMemo } from 'react';
import { ShieldCheck, CheckCircle, XCircle, Search, Filter, Image as ImageIcon, FileText, UserCheck, ShieldAlert, Download, Upload } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, DataTable, Badge, Button, Input, Select, Modal, TextArea, Skeleton } from '@/components/ui';
import { useAdminKycRequests, useUpdateKycStatus, useAdminKycDocuments, useUploadKycDocument } from '@/hooks/useAdminKyc';
import { usePagination } from '@/hooks/usePagination';
import { formatDate } from '@/utils/format';
import { adminKycService } from '@/services/admin-kyc.service';
import { mediaService } from '@/services/media.service';
import { cn } from '@/utils/cn';

export default function KycManagementPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [reason, setReason] = useState('');

  const { data, isLoading } = useAdminKycRequests({ page, limit, search, status: statusFilter || undefined });
  const { mutate: updateStatus, isPending } = useUpdateKycStatus();
  const { mutate: uploadKycDoc, isPending: isRegistering } = useUploadKycDocument();
  const { data: kycDocs, isLoading: loadingDocs } = useAdminKycDocuments(selectedUser?.id || null);

  const handleAction = (status: string) => {
    updateStatus({ userId: selectedUser.id, status, reason }, {
      onSuccess: () => setSelectedUser(null)
    });
  };

  const [isManualUploading, setManualUploading] = useState(false);

  const docImages = useMemo(() => {
    const images: { label: string; src: string }[] = [];
    
    // Automated Provider Docs
    if (kycDocs?.digioDocs?.actions) {
      kycDocs.digioDocs.actions.forEach((action: any) => {
        const card = action.details?.id_card || action.details?.aadhaar;
        if (card?.front_image_base64) 
          images.push({ label: `${action.type} (Front)`, src: `data:image/jpeg;base64,${card.front_image_base64}` });
        if (card?.back_image_base64) 
          images.push({ label: `${action.type} (Back)`, src: `data:image/jpeg;base64,${card.back_image_base64}` });
      });
    }

    // Manual Uploads
    if (kycDocs?.manualDocs) {
      kycDocs.manualDocs.forEach((doc: any) => {
        images.push({ label: `Manual: ${doc.name}`, src: doc.url });
      });
    }

    return images;
  }, [kycDocs]);

  const faceMatchScore = useMemo(() => {
    if (!kycDocs?.digioDocs?.actions) return null;
    const faceMatchAction = kycDocs.digioDocs.actions.find((a: any) => a.type === 'FACEMATCH');
    const score = faceMatchAction?.details?.match_score ?? faceMatchAction?.details?.confidence_score;
    return typeof score === 'number' ? Math.round(score) : null;
  }, [kycDocs]);

  const faceLiveness = useMemo(() => {
    if (!kycDocs?.digioDocs?.actions) return null;
    const livenessAction = kycDocs.digioDocs.actions.find((a: any) => a.type === 'LIVENESS');
    if (!livenessAction) return null;
    return {
      passed: livenessAction.status === 'SUCCESS',
      score: livenessAction.details?.liveness_score ?? livenessAction.details?.confidence_score
    };
  }, [kycDocs]);

  const handleManualUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;
    setManualUploading(true);
    try {
      const uploaded = await mediaService.uploadFile(file);
      uploadKycDoc({
        userId: selectedUser.id,
        data: { url: uploaded.url, name: file.name, mimeType: file.type, sizeBytes: file.size }
      });
    } finally {
      setManualUploading(false);
    }
  };

  const columns = [
    {
      key: 'fullName',
      header: 'Candidate',
      cell: (row: any) => (
        <div className="flex flex-col">
          <span className="font-semibold text-white">{row.fullName}</span>
          <span className="text-xs text-surface-400">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'candidate',
      header: 'Constituency',
      cell: (row: any) => row.candidate?.constituency || '—',
    },
    {
      key: 'kycStatus',
      header: 'Status',
      cell: (row: any) => (
        <Badge variant={row.kycStatus === 'APPROVED' ? 'success' : row.kycStatus === 'PENDING' ? 'warning' : 'error'}>
          {row.kycStatus}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Registered',
      cell: (row: any) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row: any) => (
        <Button variant="ghost" size="sm" onClick={() => { setSelectedUser(row); setReason(''); }}>
          Review
        </Button>
      ),
    },
  ];

  const handleExport = () => {
    adminKycService.exportCsv({
      status: statusFilter,
      search,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="KYC Management" 
        subtitle="Review and manually override candidate verification status." 
        actions={
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download size={16} className="mr-2" /> Bulk KYC Export
          </Button>
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 p-4 flex flex-wrap gap-4 items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" size={18} />
          <Input placeholder="Search users..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[{ value: '', label: 'All Statuses' }, { value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }]}
          className="w-40"
        />
      </Card>

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden">
        <DataTable columns={columns} data={data?.items || []} isLoading={isLoading} keyFn={(r) => r.id} />
      </Card>

      <Modal
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="Review KYC Submission"
        size="xl"
        className="bg-[#1E2A3A]"
        footer={
          <div className="flex justify-end gap-3">
            {selectedUser?.kycStatus === 'REJECTED' && (
              <Button variant="outline" onClick={() => handleAction('NOT_STARTED')} loading={isPending}>
                Allow Retry (Reset)
              </Button>
            )}
            <Button variant="danger" onClick={() => handleAction('REJECT')} loading={isPending}>Reject</Button>
            <Button variant="primary" onClick={() => handleAction('APPROVED')} loading={isPending}>Approve</Button>
          </div>
        }
      >
        {selectedUser && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Info & Admin Notes */}
            <div className="space-y-4">
              <div className="p-4 bg-[#0F1923] rounded-lg border border-white/10">
                <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Candidate Info</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-surface-500">Name:</span> <span className="text-white">{selectedUser.fullName}</span></p>
                  <p><span className="text-surface-500">Email:</span> <span className="text-white">{selectedUser.email}</span></p>
                  <p><span className="text-surface-500">Constituency:</span> <span className="text-white">{selectedUser.candidate?.constituency}</span></p>
                </div>
              </div>

              <div className="p-4 bg-[#0F1923] rounded-lg border border-dashed border-white/10 flex flex-col items-center gap-3">
                <p className="text-[10px] text-surface-500 uppercase font-bold text-center">Identity proof unavailable via provider?</p>
                <Button variant="outline" size="sm" className="w-full" onClick={() => document.getElementById('manual-proof')?.click()} loading={isManualUploading || isRegistering}>
                  <Upload size={14} className="mr-2" /> Upload Proof Manually
                </Button>
                <input 
                  id="manual-proof" type="file" className="hidden" 
                  accept="image/*,.pdf" onChange={handleManualUpload} 
                />
              </div>

              {/* Face Match Score */}
              {!loadingDocs && faceMatchScore !== null && (
                <div className="p-4 bg-[#0F1923] rounded-lg border border-white/10">
                  <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                    <UserCheck size={16} className="text-primary-400" /> Face Match
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-surface-500">Confidence Score</span>
                    <Badge variant={faceMatchScore >= 70 ? 'success' : faceMatchScore >= 40 ? 'warning' : 'error'}>
                      {faceMatchScore}%
                    </Badge>
                  </div>
                  <div className="mt-3 h-1.5 w-full bg-surface-800 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-1000",
                        faceMatchScore >= 70 ? "bg-success" : faceMatchScore >= 40 ? "bg-warning" : "bg-error"
                      )}
                      style={{ width: `${faceMatchScore}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Face Liveness Indicator */}
              {!loadingDocs && faceLiveness !== null && (
                <div className="p-4 bg-[#0F1923] rounded-lg border border-white/10">
                  <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                    {faceLiveness.passed ? (
                      <ShieldCheck size={16} className="text-success" />
                    ) : (
                      <ShieldAlert size={16} className="text-error" />
                    )}
                    Face Liveness
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-surface-500">Status</span>
                    <Badge variant={faceLiveness.passed ? 'success' : 'error'}>
                      {faceLiveness.passed ? 'LIVE CAPTURE' : 'SPOOF DETECTED'}
                    </Badge>
                  </div>
                  {faceLiveness.score && (
                    <p className="mt-2 text-[10px] text-surface-500 italic text-right">
                      Confidence: {Math.round(faceLiveness.score)}%
                    </p>
                  )}
                </div>
              )}

            <div className="p-3 bg-[#0F1923] rounded border border-white/10">
              <p className="text-xs text-surface-500 uppercase font-bold">Session ID</p>
              <p className="font-mono text-sm text-primary-400">{selectedUser.kycSessionId || 'N/A'}</p>
            </div>

            <TextArea label="Admin Note / Rejection Reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Provide context for this manual override..." />
            </div>

            {/* Right Col: Document Images */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-white font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                <ImageIcon size={16} className="text-primary-400" /> Identity Proofs (Digio)
              </h3>

              {loadingDocs && !isManualUploading ? (
                <div className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-lg" />
                  <Skeleton className="h-64 w-full rounded-lg" />
                </div>
              ) : docImages.length > 0 ? (
                <div className="space-y-6">
                  {docImages.map((img, idx) => (
                    <div key={idx} className="space-y-2">
                      <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">{img.label}</p>
                      <div className="bg-black/40 rounded-lg overflow-hidden border border-white/5 p-2">
                        <img src={img.src} alt={img.label} className="max-w-full h-auto mx-auto shadow-2xl" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-80 flex flex-col items-center justify-center bg-[#0F1923] rounded-lg border border-dashed border-white/10 text-surface-500 text-center px-10">
                  <FileText size={48} className="mb-4 opacity-10" />
                  <p className="text-sm">No identity proof images found in this KYC session. This could happen if the session was incomplete or expired.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}