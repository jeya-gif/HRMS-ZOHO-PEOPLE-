import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { LeaveForm } from '../../components/forms/LeaveForm';

export function LeaveApply() {
  return (
    <motion.div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--heading)]">Apply for Leave</h1>
        <Link to="/employee/leave/history" className="text-sm text-[var(--primary)] hover:underline">
          View History
        </Link>
      </div>
      <Card>
        <LeaveForm onSuccess={() => toast.success('Leave request submitted')} />
      </Card>
    </motion.div>
  );
}
