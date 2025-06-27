
import { MessageCircle } from 'lucide-react';

interface MessagesListEmptyProps {
  searchTerm: string;
  selectedProject: string;
}

const MessagesListEmpty = ({ searchTerm, selectedProject }: MessagesListEmptyProps) => {
  const hasFilters = searchTerm || selectedProject !== 'all';

  return (
    <div className="text-center py-12">
      <div className="bg-gray-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
        <MessageCircle className="h-8 w-8 text-gray-300" />
      </div>
      <p className="text-gray-500 text-lg font-medium mb-2">
        {hasFilters ? 'לא נמצאו הודעות' : 'אין הודעות עדיין'}
      </p>
      <p className="text-gray-400 text-sm">
        {hasFilters ? 'נסה לשנות את הסינון' : 'כאשר תשלח הודעות, הן יופיעו כאן'}
      </p>
    </div>
  );
};

export default MessagesListEmpty;
