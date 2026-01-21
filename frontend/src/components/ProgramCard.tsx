import { useNavigate } from 'react-router-dom';
import type { Program } from '../types';
import type { UserRole } from '../types';

interface ProgramCardProps {
  program: Program;
  role: UserRole | null;
  applicationStatus?: 'pending' | 'approved' | 'rejected' | null;
  isEnrolled?: boolean;
}

export const ProgramCard = ({
  program,
  role,
  applicationStatus,
  isEnrolled,
}: ProgramCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (!role) return;
    navigate(`/programs/${program.id}`);
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!role) {
      navigate('/login');
      return;
    }
    navigate(`/programs/${program.id}`);
  };

  const getStatusBadge = () => {
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-900/30 dark:text-blue-200">
          Admin
        </span>
      );
    }

    if (role === 'mentor') {
      return (
        <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:bg-gray-900/30 dark:text-gray-200">
          Mentor
        </span>
      );
    }

    if (role === 'student') {
      if (isEnrolled) {
        return (
          <span className="inline-flex items-center rounded-full bg-green-600 px-2.5 py-1 text-xs font-semibold text-white">
            Enrolled
          </span>
        );
      }

      if (applicationStatus === 'pending') {
        return (
          <span className="inline-flex items-center rounded-full bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white">
            Pending
          </span>
        );
      }

      if (applicationStatus === 'approved') {
        return (
          <span className="inline-flex items-center rounded-full bg-green-600 px-2.5 py-1 text-xs font-semibold text-white">
            Approved
          </span>
        );
      }

      if (applicationStatus === 'rejected') {
        return (
          <span className="inline-flex items-center rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            Rejected
          </span>
        );
      }
    }

    return null;
  };

  return (
    <div
      className={`bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-md transition-all min-h-[200px] flex flex-col ${
        role ? 'hover:shadow-xl hover:border-blue-300 dark:hover:border-blue-600 cursor-pointer transform hover:-translate-y-1' : 'cursor-default'
      }`}
      onClick={handleClick}
    >
      <div className="flex-1">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2">
          {program.title}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 min-h-[3rem]">
          {program.description || (
            <span className="text-gray-400 dark:text-gray-500 italic">No description available</span>
          )}
        </p>
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {program.start_date ? (
            <span className="font-medium">
              Starts: {new Date(program.start_date).toLocaleDateString()}
            </span>
          ) : (
            <span className="text-gray-400">Date TBD</span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {getStatusBadge()}
          <button
            type="button"
            onClick={handleViewDetails}
            className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-900 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800 dark:focus:ring-offset-gray-900"
          >
            {role ? 'View details' : 'Sign in to view'}
          </button>
        </div>
      </div>
    </div>
  );
};
