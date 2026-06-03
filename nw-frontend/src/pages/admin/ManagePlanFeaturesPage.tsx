import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, Info } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, Button, Input, Modal, DataTable, type Column, ConfirmModal, TextArea } from '@/components/ui';
import { useAdminPlanFeatures, useUpsertPlanFeature, useDeletePlanFeature } from '@/hooks/useAdminBilling';

const PLAN_TIERS = ['PLAN_1', 'PLAN_2', 'PLAN_3', 'PLAN_4', 'PLAN_5', 'PROFILE_BUILDER', 'DORMANT'];

export default function ManagePlanFeaturesPage() {
  const { data: features, isLoading } = useAdminPlanFeatures();
  const { mutate: upsertFeature, isPending: isSaving } = useUpsertPlanFeature();
  const { mutate: deleteFeature } = useDeletePlanFeature();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>(null);

  const handleOpenEdit = (feature?: any) => {
    if (feature) {
      const values: any = {};
      PLAN_TIERS.forEach(t => {
        values[t] = feature.values.find((v: any) => v.planTier === t)?.value || '';
      });
      setEditData({ ...feature, values });
    } else {
      setEditData({
        label: '',
        category: '',
        description: '',
        sortOrder: (features?.length || 0) + 1,
        values: {},
      });
    }
    setModalOpen(true);
  };

  const handleSave = () => {
    upsertFeature(editData, { onSuccess: () => setModalOpen(false) });
  };

  const columns: Column<any>[] = [
    {
      key: 'sortOrder',
      header: '#',
      cell: (row) => <span className="text-surface-500 font-mono">{row.sortOrder}</span>,
    },
    {
      key: 'label',
      header: 'Feature Label',
      cell: (row) => (
        <div>
          <p className="font-semibold text-white">{row.label}</p>
          <div className="flex items-center gap-2">
            {row.category && <p className="text-[10px] uppercase text-primary-400 font-bold">{row.category}</p>}
            {row.description && (
              <div className="group relative">
                <Info size={12} className="text-surface-500 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block w-48 p-2 bg-[#0F1923] text-[10px] text-surface-200 border border-white/10 rounded shadow-lg z-50">
                  {row.description}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'values',
      header: 'Tier Coverage',
      cell: (row) => (
        <div className="flex gap-1">
          {PLAN_TIERS.slice(0, 4).map(t => {
            const val = row.values.find((v: any) => v.planTier === t)?.value;
            return (
              <div key={t} title={`${t}: ${val}`} className={`w-3 h-3 rounded-full ${val ? 'bg-success' : 'bg-surface-700'}`} />
            );
          })}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(row)}>
            <Edit2 size={14} />
          </Button>
          <Button variant="ghost" size="sm" className="text-error" onClick={() => setDeleteId(row.id)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Plan Feature Management"
        subtitle="Control the comparison matrix displayed on the pricing page."
        breadcrumbs={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Admin', to: '/dashboard/admin' },
          { label: 'Plan Features' },
        ]}
        actions={
          <Button size="sm" onClick={() => handleOpenEdit()}>
            <Plus size={16} className="mr-2" /> Add Feature
          </Button>
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden">
        <DataTable
          columns={columns}
          data={features || []}
          isLoading={isLoading}
          keyFn={(r) => r.id}
        />
      </Card>

      {/* Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editData?.id ? 'Edit Plan Feature' : 'New Plan Feature'}
        size="lg"
        className="bg-[#1E2A3A]"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={isSaving} onClick={handleSave}><Save size={16} className="mr-2" /> Save Changes</Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Label"
              placeholder="e.g., AI Content Credits"
              value={editData?.label}
              onChange={(e) => setEditData({ ...editData, label: e.target.value })}
            />
            <Input
              label="Category (Optional)"
              placeholder="e.g., Intelligence"
              value={editData?.category}
              onChange={(e) => setEditData({ ...editData, category: e.target.value })}
            />
          </div>

          <TextArea
            label="Description (for Tooltips)"
            placeholder="Explain what this feature provides to the user..."
            value={editData?.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
          />

          <div className="border-t border-white/5 pt-4">
            <h4 className="text-sm font-bold text-surface-400 uppercase tracking-widest mb-4">Values Per Plan Tier</h4>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              {PLAN_TIERS.map(tier => (
                <div key={tier} className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-surface-500 w-24 shrink-0">{tier}</span>
                  <Input
                    placeholder="e.g. true, 1000, Basic"
                    className="h-8 text-xs"
                    value={editData?.values[tier] || ''}
                    onChange={(e) => setEditData({
                      ...editData,
                      values: { ...editData.values, [tier]: e.target.value }
                    })}
                  />
                </div>
              ))}
            </div>
            <p className="text-[10px] text-surface-500 mt-4 italic">
              Note: Use "true" or "false" strings to render checkmarks/dashes in the comparison table.
            </p>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteFeature(deleteId!, { onSuccess: () => setDeleteId(null) })}
        title="Remove Feature"
        message="Are you sure you want to remove this feature from all plan comparisons? This cannot be undone."
      />
    </div>
  );
}
