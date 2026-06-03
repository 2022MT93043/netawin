import { IndianRupee, Plus } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/Button';

export default function ExpensePage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Expense Tracker"
        subtitle="Track and manage campaign expenditures"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Expenses' }]}
        actions={
          <Button>
            <Plus size={16} />
            Add Expense
          </Button>
        }
      />
      <Card>
        <EmptyState
          icon={<IndianRupee size={28} />}
          title="No expenses recorded"
          description="Start tracking campaign expenditures to stay within your budget limits."
          action={
            <Button>
              <Plus size={16} /> Add Expense
            </Button>
          }
        />
      </Card>
    </div>
  );
}
